// The Door Was Cat-Shaped. Node 22 standard library; JavaScript-compatible syntax.
const fs = require('node:fs');
const path = require('node:path');
const { deflateSync } = require('node:zlib');

const SIZE = 960;
const SUPERSAMPLE = 2;
const TAU = Math.PI * 2;

const INK = [23, 49, 51];
const WALL = [39, 79, 82];
const FLOOR = [236, 220, 190];
const PAPER = [249, 239, 207];
const PAPER_LIGHT = [255, 250, 230];
const PAPER_FOLD = [207, 190, 153];
const WOOD = [151, 96, 61];
const WOOD_LIGHT = [187, 130, 75];
const ORANGE = [237, 165, 76];
const ORANGE_SHADE = [208, 126, 55];
const CREAM = [255, 241, 206];
const CORAL = [207, 108, 89];

class Canvas {
  constructor(size = SIZE, scale = SUPERSAMPLE) {
    this.size = size;
    this.scale = scale;
    this.width = size * scale;
    this.pixels = Buffer.alloc(this.width * this.width * 3);
    this.pixels.fill(Buffer.from(WALL));
  }

  // Fill an RGB buffer using even/odd scanline intersections at pixel centers.
  polygon(vertices, color) {
    const points = vertices.map(([x, y]) => [x * this.scale, y * this.scale]);
    if (points.length < 3) return;
    const ys = points.map((point) => point[1]);
    const first = Math.max(0, Math.ceil(Math.min(...ys) - 0.5));
    const last = Math.min(this.width - 1, Math.floor(Math.max(...ys) - 0.5));
    const rgb = Buffer.from(color);
    for (let row = first; row <= last; row++) {
      const scan = row + 0.5;
      const crossings = [];
      for (let i = 0; i < points.length; i++) {
        const [x1, y1] = points[i];
        const [x2, y2] = points[(i + 1) % points.length];
        if ((y1 <= scan && scan < y2) || (y2 <= scan && scan < y1)) {
          crossings.push(x1 + (scan - y1) * (x2 - x1) / (y2 - y1));
        }
      }
      crossings.sort((a, b) => a - b);
      for (let i = 0; i + 1 < crossings.length; i += 2) {
        const start = Math.max(0, Math.ceil(crossings[i] - 0.5));
        const stop = Math.min(this.width, Math.ceil(crossings[i + 1] - 0.5));
        if (stop > start) {
          const offset = (row * this.width + start) * 3;
          this.pixels.fill(rgb, offset, offset + (stop - start) * 3);
        }
      }
    }
  }

  ellipse(cx, cy, rx, ry, color) {
    const vertices = [];
    for (let i = 0; i < 96; i++) {
      const angle = i * TAU / 96;
      vertices.push([cx + rx * Math.cos(angle), cy + ry * Math.sin(angle)]);
    }
    this.polygon(vertices, color);
  }

  // Segment quadrilaterals and round discs provide continuous joins and caps.
  line(points, color, width, closed = false) {
    const radius = width / 2;
    const segments = closed ? points.length : points.length - 1;
    for (let i = 0; i < segments; i++) {
      const [x1, y1] = points[i];
      const [x2, y2] = points[(i + 1) % points.length];
      const length = Math.hypot(x2 - x1, y2 - y1);
      if (length > 0) {
        const dx = -(y2 - y1) * radius / length;
        const dy = (x2 - x1) * radius / length;
        this.polygon([
          [x1 + dx, y1 + dy], [x2 + dx, y2 + dy],
          [x2 - dx, y2 - dy], [x1 - dx, y1 - dy],
        ], color);
      }
    }
    for (const [x, y] of points) this.ellipse(x, y, radius, radius, color);
  }

  path(commands, fill = null, stroke = null, width = 1, transform = null) {
    let points = flatten(commands);
    if (transform) points = points.map(([x, y]) => transform(x, y));
    if (fill !== null) this.polygon(points, fill);
    if (stroke !== null) {
      this.line(points, stroke, width, commands[commands.length - 1][0] === 'Z');
    }
    return points;
  }

  // Exact 2 by 2 box coverage, rounded to the nearest 8-bit channel value.
  downsample() {
    if (this.scale !== 2) throw new Error('This renderer uses 2x supersampling');
    const source = this.pixels;
    const result = Buffer.alloc(this.size * this.size * 3);
    const stride = this.width * 3;
    let target = 0;
    for (let y = 0; y < this.size; y++) {
      const row = y * 2 * stride;
      for (let x = 0; x < this.size; x++) {
        const p = row + x * 6;
        for (let channel = 0; channel < 3; channel++) {
          const i = p + channel;
          result[target++] = Math.floor((
            source[i] + source[i + 3] +
            source[i + stride] + source[i + stride + 3] + 2
          ) / 4);
        }
      }
    }
    return result;
  }
}

// Flatten quadratic/cubic Bezier paths with fixed deterministic subdivision.
function flatten(commands) {
  const points = [];
  let current = [0, 0];
  for (const [kind, ...values] of commands) {
    if (kind === 'M' || kind === 'L') {
      current = values;
      points.push(current);
    } else if (kind === 'Q' || kind === 'C') {
      const controls = [current];
      for (let i = 0; i < values.length; i += 2) {
        controls.push([values[i], values[i + 1]]);
      }
      let length = 0;
      for (let i = 1; i < controls.length; i++) {
        length += Math.hypot(controls[i][0] - controls[i - 1][0],
                             controls[i][1] - controls[i - 1][1]);
      }
      const steps = Math.max(8, Math.ceil(length / 7));
      for (let step = 1; step <= steps; step++) {
        const t = step / steps;
        const s = 1 - t;
        const weights = kind === 'Q'
          ? [s * s, 2 * s * t, t * t]
          : [s ** 3, 3 * s * s * t, 3 * s * t * t, t ** 3];
        const point = [0, 0];
        for (let i = 0; i < weights.length; i++) {
          point[0] += weights[i] * controls[i][0];
          point[1] += weights[i] * controls[i][1];
        }
        points.push(point);
      }
      current = controls[controls.length - 1];
    } else if (kind !== 'Z') {
      throw new Error('Unknown path command: ' + kind);
    }
  }
  return points;
}

// The actual cat and its incriminating hole share one recognizable silhouette.
const CAT = [
  ['M', 566, 302], ['L', 561, 220],
  ['Q', 560, 205, 576, 217], ['L', 626, 253],
  ['C', 655, 244, 699, 244, 729, 253], ['L', 782, 212],
  ['Q', 794, 205, 794, 220], ['L', 792, 309],
  ['C', 821, 342, 823, 389, 802, 424],
  ['C', 789, 447, 773, 461, 756, 470],
  ['C', 786, 509, 801, 566, 804, 625],
  ['C', 821, 660, 834, 695, 837, 736],
  ['C', 869, 732, 889, 711, 889, 681],
  ['C', 889, 659, 879, 646, 864, 649],
  ['C', 845, 651, 835, 634, 839, 617],
  ['C', 842, 600, 857, 589, 877, 594],
  ['C', 925, 601, 943, 647, 936, 695],
  ['C', 929, 756, 892, 799, 837, 806],
  ['L', 590, 806], ['C', 553, 806, 536, 784, 544, 750],
  ['C', 558, 696, 565, 663, 562, 620],
  ['C', 564, 553, 578, 511, 601, 472],
  ['C', 571, 460, 548, 439, 540, 412],
  ['C', 522, 367, 535, 330, 566, 302], ['Z'],
];

function tornOutline(points) {
  const result = [];
  const rhythm = [0, 1.8, -1.1, 3.2, -0.8, 0.7, -2.4];
  let count = 0;
  for (let i = 0; i < points.length; i++) {
    const [x1, y1] = points[i];
    const [x2, y2] = points[(i + 1) % points.length];
    const length = Math.hypot(x2 - x1, y2 - y1);
    if (length === 0) continue;
    const pieces = Math.max(1, Math.ceil(length / 8));
    const nx = -(y2 - y1) / length;
    const ny = (x2 - x1) / length;
    for (let piece = 0; piece < pieces; piece++) {
      const t = piece / pieces;
      const displacement = rhythm[count++ % rhythm.length];
      result.push([x1 + (x2 - x1) * t + nx * displacement,
                   y1 + (y2 - y1) * t + ny * displacement]);
    }
  }
  return result;
}

function drawScreen(canvas) {
  // A wood frame holding paper, with attached folds around the torn opening.
  canvas.ellipse(266, 849, 231, 19, [202, 187, 155]);
  canvas.path([
    ['M', 46, 126], ['Q', 46, 110, 63, 110], ['L', 467, 110],
    ['Q', 483, 110, 483, 126], ['L', 483, 823],
    ['L', 46, 823], ['Z'],
  ], WOOD, INK, 7);
  canvas.polygon([[67, 134], [462, 134], [462, 799], [67, 799]], PAPER);
  canvas.polygon([[67, 134], [462, 134], [462, 145], [67, 145]], PAPER_FOLD);
  canvas.polygon([[67, 145], [76, 145], [76, 799], [67, 799]], [233, 217, 179]);
  canvas.polygon([[53, 118], [64, 118], [64, 812], [53, 812]], WOOD_LIGHT);
  canvas.polygon([[465, 118], [476, 118], [476, 812], [465, 812]], WOOD_LIGHT);
  canvas.polygon([[67, 115], [462, 115], [462, 124], [67, 124]], WOOD_LIGHT);
  for (const x of [63, 459]) {
    canvas.path([
      ['M', x - 12, 816], ['L', x + 12, 816],
      ['L', x + 19, 853], ['L', x - 22, 853], ['Z'],
    ], WOOD, INK, 6);
    canvas.line([[x - 12, 822], [x - 16, 846]], WOOD_LIGHT, 5);
  }

  const hole = flatten(CAT).map(([x, y]) =>
    [211 + (x - 673) * 0.84, 257 + (y - 205) * 0.84]);
  const ragged = tornOutline(hole);
  canvas.polygon(ragged, WALL);
  canvas.line(ragged, [220, 203, 164], 3, true);

  canvas.path([
    ['M', 119, 273], ['L', 117, 312], ['L', 139, 326],
    ['L', 132, 295], ['Z'],
  ], PAPER_LIGHT);
  canvas.polygon([[117, 312], [139, 326], [127, 315]], PAPER_FOLD);
  canvas.line([[119, 273], [132, 295]], [227, 208, 167], 2);

  canvas.polygon([[99, 365], [112, 389], [96, 429], [88, 398]], [24, 58, 60]);
  canvas.path([
    ['M', 98, 357], ['Q', 106, 375, 122, 388],
    ['L', 101, 421], ['Q', 109, 388, 96, 374], ['Z'],
  ], PAPER_LIGHT);
  canvas.polygon([[122, 388], [112, 399], [101, 421]], PAPER_FOLD);

  canvas.polygon([[320, 418], [297, 460], [323, 479], [342, 452]], [24, 58, 60]);
  canvas.path([
    ['M', 322, 414], ['Q', 315, 438, 297, 456],
    ['L', 330, 477], ['Q', 323, 450, 342, 440], ['Z'],
  ], PAPER_LIGHT);
  canvas.polygon([[297, 456], [313, 456], [330, 477]], PAPER_FOLD);
  canvas.line([[322, 414], [313, 439]], [230, 211, 172], 2);

  canvas.path([
    ['M', 117, 565], ['L', 133, 587], ['L', 109, 611],
    ['Q', 116, 592, 107, 580], ['Z'],
  ], PAPER_LIGHT);
  canvas.polygon([[133, 587], [122, 588], [109, 611]], PAPER_FOLD);
  canvas.path([
    ['M', 198, 760], ['L', 216, 740], ['L', 235, 761],
    ['L', 220, 787], ['Z'],
  ], PAPER_LIGHT);
  canvas.polygon([[198, 760], [235, 761], [220, 787]], PAPER_FOLD);
  canvas.line([[198, 760], [235, 761]], [234, 216, 178], 2);
  canvas.line([[339, 299], [352, 291], [359, 279]], [222, 204, 164], 2.5);
}

function drawCat(canvas) {
  const catPosition = (x, y) => [x - 12, y + 20];
  const shape = (commands, fill = null, stroke = null, width = 1) =>
    canvas.path(commands, fill, stroke, width, catPosition);

  canvas.ellipse(730, 838, 199, 21, [202, 187, 155]);
  canvas.ellipse(680, 832, 126, 10, [180, 165, 137]);
  shape(CAT, ORANGE, INK, 9);

  // Broad fur planes keep the silhouette and calm expression prominent.
  shape([
    ['M', 601, 472], ['C', 580, 529, 588, 594, 585, 654],
    ['C', 584, 719, 559, 756, 582, 787],
    ['Q', 603, 803, 638, 801], ['L', 590, 801],
    ['C', 557, 801, 541, 781, 550, 751],
    ['C', 568, 690, 566, 659, 568, 620],
    ['C', 569, 549, 581, 510, 601, 472], ['Z'],
  ], ORANGE_SHADE);
  shape([
    ['M', 813, 743], ['C', 858, 766, 903, 727, 913, 692],
    ['C', 923, 653, 908, 623, 888, 610],
    ['C', 925, 621, 937, 655, 930, 694],
    ['C', 922, 749, 887, 790, 836, 797], ['L', 814, 797], ['Z'],
  ], ORANGE_SHADE);

  // A cream bib and touching paws give the upright cat a polite posture.
  shape([
    ['M', 619, 468], ['Q', 673, 491, 731, 468],
    ['C', 748, 514, 738, 558, 717, 590],
    ['Q', 699, 624, 678, 653],
    ['Q', 650, 623, 630, 592],
    ['C', 609, 554, 602, 507, 619, 468], ['Z'],
  ], CREAM);
  shape([
    ['M', 608, 615], ['Q', 601, 689, 607, 768],
    ['Q', 612, 796, 641, 795], ['Q', 669, 796, 674, 779],
    ['Q', 681, 799, 708, 795], ['Q', 735, 795, 738, 771],
    ['Q', 744, 690, 735, 615],
  ], null, INK, 6);
  shape([
    ['M', 606, 760], ['Q', 630, 748, 657, 758],
    ['Q', 673, 768, 672, 785], ['Q', 659, 801, 631, 795],
    ['Q', 607, 795, 606, 778], ['Z'],
  ], CREAM, INK, 5);
  shape([
    ['M', 676, 784], ['Q', 673, 763, 691, 757],
    ['Q', 715, 748, 739, 761], ['L', 739, 778],
    ['Q', 737, 795, 710, 796], ['Q', 685, 799, 676, 784], ['Z'],
  ], CREAM, INK, 5);
  shape([['M', 674, 651], ['L', 674, 778]], null, INK, 5);
  for (const x of [628, 646, 702, 720]) {
    shape([['M', x, 783], ['L', x, 792]], null, [172, 146, 112], 3);
  }

  shape([['M', 578, 237], ['L', 584, 302], ['L', 613, 276], ['Z']], CORAL);
  shape([['M', 779, 235], ['L', 747, 274], ['L', 777, 301], ['Z']], CORAL);
  shape([
    ['M', 647, 255], ['L', 654, 292], ['Q', 660, 303, 666, 292],
    ['L', 670, 250], ['Z'],
  ], ORANGE_SHADE);
  shape([
    ['M', 677, 250], ['L', 681, 293], ['Q', 687, 302, 693, 291],
    ['L', 700, 254], ['Z'],
  ], ORANGE_SHADE);
  shape([
    ['M', 709, 257], ['L', 706, 281], ['Q', 708, 289, 714, 283],
    ['L', 727, 261], ['Z'],
  ], ORANGE_SHADE);

  shape([
    ['M', 582, 392], ['C', 601, 378, 630, 392, 648, 404],
    ['Q', 673, 409, 699, 404],
    ['C', 720, 390, 748, 379, 766, 392],
    ['C', 772, 418, 747, 449, 718, 459],
    ['Q', 674, 476, 631, 459],
    ['C', 604, 451, 582, 421, 582, 392], ['Z'],
  ], CREAM);

  // Closed eyelids, a level head, and a small smile carry the innocent act.
  shape([['M', 588, 357], ['C', 601, 375, 623, 380, 640, 363]], null, INK, 10);
  shape([['M', 707, 363], ['C', 724, 380, 746, 375, 759, 357]], null, INK, 10);
  shape([
    ['M', 661, 397], ['Q', 674, 393, 687, 397],
    ['Q', 686, 403, 674, 411], ['Q', 663, 404, 661, 397], ['Z'],
  ], CORAL, INK, 3);
  shape([['M', 674, 411], ['L', 674, 420]], null, INK, 4);
  shape([['M', 650, 420], ['Q', 660, 433, 674, 420],
         ['Q', 688, 433, 698, 420]], null, INK, 4);
  for (const commands of [
    [['M', 606, 404], ['L', 551, 393]],
    [['M', 607, 419], ['L', 551, 423]],
    [['M', 741, 404], ['L', 795, 393]],
    [['M', 740, 419], ['L', 795, 423]],
  ]) {
    shape(commands, null, INK, 4);
  }
  shape([['M', 837, 736], ['Q', 831, 767, 812, 781]], null, INK, 6);
  shape([['M', 771, 710], ['Q', 795, 741, 784, 780]], null, ORANGE_SHADE, 7);
}

// PNG CRC32, using the standard reflected polynomial and our own lookup table.
const CRC_TABLE = new Uint32Array(256);
for (let n = 0; n < 256; n++) {
  let value = n;
  for (let bit = 0; bit < 8; bit++) {
    value = (value & 1) ? (0xedb88320 ^ (value >>> 1)) : (value >>> 1);
  }
  CRC_TABLE[n] = value >>> 0;
}

function crc32(bytes) {
  let crc = 0xffffffff;
  for (let i = 0; i < bytes.length; i++) {
    crc = CRC_TABLE[(crc ^ bytes[i]) & 255] ^ (crc >>> 8);
  }
  return (crc ^ 0xffffffff) >>> 0;
}

function pngChunk(kind, payload) {
  const chunk = Buffer.alloc(payload.length + 12);
  chunk.writeUInt32BE(payload.length, 0);
  chunk.write(kind, 4, 4, 'ascii');
  payload.copy(chunk, 8);
  chunk.writeUInt32BE(crc32(chunk.subarray(4, 8 + payload.length)), 8 + payload.length);
  return chunk;
}

function encodePng(width, height, rgb) {
  if (rgb.length !== width * height * 3) throw new Error('Invalid RGB buffer size');
  const stride = width * 3;
  const filtered = Buffer.alloc((stride + 1) * height);
  for (let y = 0; y < height; y++) {
    const start = y * stride;
    const dest = y * (stride + 1);
    filtered[dest] = 1; // PNG Sub filter: compress edges, leave solid regions simple.
    for (let x = 0; x < stride; x++) {
      const left = x >= 3 ? rgb[start + x - 3] : 0;
      filtered[dest + x + 1] = (rgb[start + x] - left) & 255;
    }
  }
  const header = Buffer.alloc(13);
  header.writeUInt32BE(width, 0);
  header.writeUInt32BE(height, 4);
  header[8] = 8; // Eight bits per channel.
  header[9] = 2; // Truecolor RGB; no palette, alpha, or interlacing.
  return Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    pngChunk('IHDR', header),
    pngChunk('IDAT', deflateSync(filtered, { level: 9 })),
    pngChunk('IEND', Buffer.alloc(0)),
  ]);
}

function render() {
  const canvas = new Canvas();
  canvas.polygon([[0, 798], [SIZE, 798], [SIZE, SIZE], [0, SIZE]], FLOOR);
  drawScreen(canvas);
  drawCat(canvas);
  return canvas.downsample();
}

function main() {
  const image = encodePng(SIZE, SIZE, render());
  if (image.length > 1_048_576) throw new Error('PNG exceeds the one MiB gate');
  const output = path.resolve(process.env.MAKEFUN_OUTPUT_DIR || '/output');
  const firstCreated = fs.mkdirSync(output, { recursive: true, mode: 0o755 });
  // Make our new directories accessible even under a restrictive umask.
  // An existing root-owned output mount must keep its existing permissions.
  if (firstCreated !== undefined) {
    for (let directory = output; ; directory = path.dirname(directory)) {
      fs.chmodSync(directory, 0o755);
      if (directory === firstCreated) break;
    }
  }
  const destination = path.join(output, 'entry.png');
  fs.writeFileSync(destination, image, { mode: 0o644 });
  fs.chmodSync(destination, 0o644);
  console.log(`entry.png: ${SIZE}x${SIZE}, ${image.length} bytes`);
}

main();
