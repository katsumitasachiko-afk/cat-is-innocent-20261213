"""An innocent cat and a remarkably specific hole. Python standard library only."""

import math
import os
from pathlib import Path
import struct
import zlib


SIZE = 960
SUPERSAMPLE = 2

INK = (23, 49, 51)
WALL = (39, 79, 82)
FLOOR = (236, 220, 190)
PAPER = (249, 239, 207)
PAPER_LIGHT = (255, 250, 230)
PAPER_FOLD = (207, 190, 153)
WOOD = (151, 96, 61)
WOOD_LIGHT = (187, 130, 75)
ORANGE = (237, 165, 76)
ORANGE_SHADE = (208, 126, 55)
CREAM = (255, 241, 206)
CORAL = (207, 108, 89)


class Canvas:
    """Scanline-filled vector shapes over an RGB bytearray."""

    def __init__(self, size=SIZE, scale=SUPERSAMPLE):
        self.size = size
        self.scale = scale
        self.width = size * scale
        self.pixels = bytearray(bytes(WALL) * (self.width * self.width))

    def polygon(self, vertices, color):
        points = [(x * self.scale, y * self.scale) for x, y in vertices]
        if len(points) < 3:
            return
        first = max(0, math.ceil(min(y for _, y in points) - 0.5))
        last = min(self.width - 1, math.floor(max(y for _, y in points) - 0.5))
        edges = list(zip(points, points[1:] + points[:1]))
        rgb = bytes(color)
        for row in range(first, last + 1):
            scan = row + 0.5
            crossings = []
            for (x1, y1), (x2, y2) in edges:
                if (y1 <= scan < y2) or (y2 <= scan < y1):
                    crossings.append(x1 + (scan - y1) * (x2 - x1) / (y2 - y1))
            crossings.sort()
            for left, right in zip(crossings[::2], crossings[1::2]):
                start = max(0, math.ceil(left - 0.5))
                stop = min(self.width, math.ceil(right - 0.5))
                if stop > start:
                    offset = (row * self.width + start) * 3
                    self.pixels[offset:offset + (stop - start) * 3] = rgb * (stop - start)

    def ellipse(self, cx, cy, rx, ry, color):
        self.polygon([
            (cx + rx * math.cos(i * math.tau / 96),
             cy + ry * math.sin(i * math.tau / 96))
            for i in range(96)
        ], color)

    def line(self, points, color, width, closed=False):
        """Round joins/caps are made from discs and segment quadrilaterals."""
        radius = width / 2
        pairs = list(zip(points, points[1:]))
        if closed:
            pairs.append((points[-1], points[0]))
        for (x1, y1), (x2, y2) in pairs:
            length = math.hypot(x2 - x1, y2 - y1)
            if length:
                dx = -(y2 - y1) * radius / length
                dy = (x2 - x1) * radius / length
                self.polygon([(x1 + dx, y1 + dy), (x2 + dx, y2 + dy),
                              (x2 - dx, y2 - dy), (x1 - dx, y1 - dy)], color)
        for x, y in points:
            self.ellipse(x, y, radius, radius, color)

    def path(self, commands, fill=None, stroke=None, width=1, transform=None):
        points = flatten(commands)
        if transform:
            points = [transform(x, y) for x, y in points]
        if fill is not None:
            self.polygon(points, fill)
        if stroke is not None:
            self.line(points, stroke, width, commands[-1][0] == "Z")
        return points

    def downsample(self):
        """Exact 2 by 2 box coverage, rounded to nearest 8-bit channel."""
        assert self.scale == 2
        source = self.pixels
        result = bytearray(self.size * self.size * 3)
        stride = self.width * 3
        target = 0
        for y in range(self.size):
            row = y * 2 * stride
            for x in range(self.size):
                p = row + x * 6
                for channel in range(3):
                    i = p + channel
                    result[target] = (
                        source[i] + source[i + 3] +
                        source[i + stride] + source[i + stride + 3] + 2
                    ) // 4
                    target += 1
        return bytes(result)


def flatten(commands):
    """Flatten quadratic/cubic Bezier paths to deterministic polygon vertices."""
    points = []
    current = (0, 0)
    for command in commands:
        kind, *values = command
        if kind in ("M", "L"):
            current = tuple(values)
            points.append(current)
        elif kind in ("Q", "C"):
            controls = [current] + list(zip(values[::2], values[1::2]))
            length = sum(math.dist(a, b) for a, b in zip(controls, controls[1:]))
            steps = max(8, math.ceil(length / 7))
            for step in range(1, steps + 1):
                t = step / steps
                s = 1 - t
                if kind == "Q":
                    weights = (s * s, 2 * s * t, t * t)
                else:
                    weights = (s ** 3, 3 * s * s * t, 3 * s * t * t, t ** 3)
                points.append(tuple(sum(w * p[c] for w, p in zip(weights, controls))
                                    for c in (0, 1)))
            current = controls[-1]
        elif kind != "Z":
            raise ValueError("Unknown path command: " + kind)
    return points


# Both shapes use this outline: pointed ears, broad head, seated body, curled tail.
CAT = [
    ("M", 566, 302), ("L", 561, 220),
    ("Q", 560, 205, 576, 217), ("L", 626, 253),
    ("C", 655, 244, 699, 244, 729, 253), ("L", 782, 212),
    ("Q", 794, 205, 794, 220), ("L", 792, 309),
    ("C", 821, 342, 823, 389, 802, 424),
    ("C", 789, 447, 773, 461, 756, 470),
    ("C", 786, 509, 801, 566, 804, 625),
    ("C", 821, 660, 834, 695, 837, 736),
    ("C", 869, 732, 889, 711, 889, 681),
    ("C", 889, 659, 879, 646, 864, 649),
    ("C", 845, 651, 835, 634, 839, 617),
    ("C", 842, 600, 857, 589, 877, 594),
    ("C", 925, 601, 943, 647, 936, 695),
    ("C", 929, 756, 892, 799, 837, 806),
    ("L", 590, 806), ("C", 553, 806, 536, 784, 544, 750),
    ("C", 558, 696, 565, 663, 562, 620),
    ("C", 564, 553, 578, 511, 601, 472),
    ("C", 571, 460, 548, 439, 540, 412),
    ("C", 522, 367, 535, 330, 566, 302), ("Z",),
]


def torn_outline(points):
    """A repeating hand-designed tear rhythm; no random values or seeds."""
    result = []
    rhythm = (0.0, 1.8, -1.1, 3.2, -0.8, 0.7, -2.4)
    count = 0
    for (x1, y1), (x2, y2) in zip(points, points[1:] + points[:1]):
        length = math.hypot(x2 - x1, y2 - y1)
        if not length:
            continue
        pieces = max(1, math.ceil(length / 8))
        nx, ny = -(y2 - y1) / length, (x2 - x1) / length
        for i in range(pieces):
            t = i / pieces
            displacement = rhythm[count % len(rhythm)]
            result.append((x1 + (x2 - x1) * t + nx * displacement,
                           y1 + (y2 - y1) * t + ny * displacement))
            count += 1
    return result


def draw_screen(canvas):
    # The panel is paper stretched in a wooden frame, without any glass.
    canvas.ellipse(266, 849, 231, 19, (202, 187, 155))
    canvas.path([
        ("M", 46, 126), ("Q", 46, 110, 63, 110), ("L", 467, 110),
        ("Q", 483, 110, 483, 126), ("L", 483, 823),
        ("L", 46, 823), ("Z",),
    ], WOOD, INK, 7)
    canvas.polygon([(67, 134), (462, 134), (462, 799), (67, 799)], PAPER)
    canvas.polygon([(67, 134), (462, 134), (462, 145), (67, 145)], PAPER_FOLD)
    canvas.polygon([(67, 145), (76, 145), (76, 799), (67, 799)], (233, 217, 179))
    canvas.polygon([(53, 118), (64, 118), (64, 812), (53, 812)], WOOD_LIGHT)
    canvas.polygon([(465, 118), (476, 118), (476, 812), (465, 812)], WOOD_LIGHT)
    canvas.polygon([(67, 115), (462, 115), (462, 124), (67, 124)], WOOD_LIGHT)
    for x in (63, 459):
        canvas.path([
            ("M", x - 12, 816), ("L", x + 12, 816),
            ("L", x + 19, 853), ("L", x - 22, 853), ("Z",),
        ], WOOD, INK, 6)
        canvas.line([(x - 12, 822), (x - 16, 846)], WOOD_LIGHT, 5)

    hole = [(211 + (x - 673) * 0.84, 257 + (y - 205) * 0.84)
            for x, y in flatten(CAT)]
    ragged = torn_outline(hole)
    canvas.polygon(ragged, WALL)
    canvas.line(ragged, (220, 203, 164), 3, closed=True)

    # Connected curls and exposed paper backs make the missing silhouette a tear.
    canvas.path([
        ("M", 119, 273), ("L", 117, 312), ("L", 139, 326),
        ("L", 132, 295), ("Z",),
    ], PAPER_LIGHT)
    canvas.polygon([(117, 312), (139, 326), (127, 315)], PAPER_FOLD)
    canvas.line([(119, 273), (132, 295)], (227, 208, 167), 2)

    canvas.polygon([(99, 365), (112, 389), (96, 429), (88, 398)], (24, 58, 60))
    canvas.path([
        ("M", 98, 357), ("Q", 106, 375, 122, 388),
        ("L", 101, 421), ("Q", 109, 388, 96, 374), ("Z",),
    ], PAPER_LIGHT)
    canvas.polygon([(122, 388), (112, 399), (101, 421)], PAPER_FOLD)

    canvas.polygon([(320, 418), (297, 460), (323, 479), (342, 452)], (24, 58, 60))
    canvas.path([
        ("M", 322, 414), ("Q", 315, 438, 297, 456),
        ("L", 330, 477), ("Q", 323, 450, 342, 440), ("Z",),
    ], PAPER_LIGHT)
    canvas.polygon([(297, 456), (313, 456), (330, 477)], PAPER_FOLD)
    canvas.line([(322, 414), (313, 439)], (230, 211, 172), 2)

    canvas.path([
        ("M", 117, 565), ("L", 133, 587), ("L", 109, 611),
        ("Q", 116, 592, 107, 580), ("Z",),
    ], PAPER_LIGHT)
    canvas.polygon([(133, 587), (122, 588), (109, 611)], PAPER_FOLD)
    canvas.path([
        ("M", 198, 760), ("L", 216, 740), ("L", 235, 761),
        ("L", 220, 787), ("Z",),
    ], PAPER_LIGHT)
    canvas.polygon([(198, 760), (235, 761), (220, 787)], PAPER_FOLD)
    canvas.line([(198, 760), (235, 761)], (234, 216, 178), 2)
    canvas.line([(339, 299), (352, 291), (359, 279)], (222, 204, 164), 2.5)


def draw_cat(canvas):
    cat_position = lambda x, y: (x - 12, y + 20)

    def shape(commands, fill=None, stroke=None, width=1):
        return canvas.path(commands, fill, stroke, width, cat_position)

    canvas.ellipse(730, 838, 199, 21, (202, 187, 155))
    canvas.ellipse(680, 832, 126, 10, (180, 165, 137))
    shape(CAT, ORANGE, INK, 9)

    # Broad fur planes, no texture noise: the joke should survive a small image.
    shape([
        ("M", 601, 472), ("C", 580, 529, 588, 594, 585, 654),
        ("C", 584, 719, 559, 756, 582, 787),
        ("Q", 603, 803, 638, 801), ("L", 590, 801),
        ("C", 557, 801, 541, 781, 550, 751),
        ("C", 568, 690, 566, 659, 568, 620),
        ("C", 569, 549, 581, 510, 601, 472), ("Z",),
    ], ORANGE_SHADE)
    shape([
        ("M", 813, 743), ("C", 858, 766, 903, 727, 913, 692),
        ("C", 923, 653, 908, 623, 888, 610),
        ("C", 925, 621, 937, 655, 930, 694),
        ("C", 922, 749, 887, 790, 836, 797), ("L", 814, 797), ("Z",),
    ], ORANGE_SHADE)

    # A clean bib and touching front paws give the cat a very polite posture.
    shape([
        ("M", 619, 468), ("Q", 673, 491, 731, 468),
        ("C", 748, 514, 738, 558, 717, 590),
        ("Q", 699, 624, 678, 653),
        ("Q", 650, 623, 630, 592),
        ("C", 609, 554, 602, 507, 619, 468), ("Z",),
    ], CREAM)
    shape([
        ("M", 608, 615), ("Q", 601, 689, 607, 768),
        ("Q", 612, 796, 641, 795), ("Q", 669, 796, 674, 779),
        ("Q", 681, 799, 708, 795), ("Q", 735, 795, 738, 771),
        ("Q", 744, 690, 735, 615),
    ], None, INK, 6)
    shape([
        ("M", 606, 760), ("Q", 630, 748, 657, 758),
        ("Q", 673, 768, 672, 785), ("Q", 659, 801, 631, 795),
        ("Q", 607, 795, 606, 778), ("Z",),
    ], CREAM, INK, 5)
    shape([
        ("M", 676, 784), ("Q", 673, 763, 691, 757),
        ("Q", 715, 748, 739, 761), ("L", 739, 778),
        ("Q", 737, 795, 710, 796), ("Q", 685, 799, 676, 784), ("Z",),
    ], CREAM, INK, 5)
    shape([("M", 674, 651), ("L", 674, 778)], None, INK, 5)
    for x in (628, 646, 702, 720):
        shape([("M", x, 783), ("L", x, 792)], None, (172, 146, 112), 3)

    # Warm inner ears and three large, quiet forehead markings.
    shape([("M", 578, 237), ("L", 584, 302), ("L", 613, 276), ("Z",)], CORAL)
    shape([("M", 779, 235), ("L", 747, 274), ("L", 777, 301), ("Z",)], CORAL)
    shape([
        ("M", 647, 255), ("L", 654, 292), ("Q", 660, 303, 666, 292),
        ("L", 670, 250), ("Z",),
    ], ORANGE_SHADE)
    shape([
        ("M", 677, 250), ("L", 681, 293), ("Q", 687, 302, 693, 291),
        ("L", 700, 254), ("Z",),
    ], ORANGE_SHADE)
    shape([
        ("M", 709, 257), ("L", 706, 281), ("Q", 708, 289, 714, 283),
        ("L", 727, 261), ("Z",),
    ], ORANGE_SHADE)

    shape([
        ("M", 582, 392), ("C", 601, 378, 630, 392, 648, 404),
        ("Q", 673, 409, 699, 404),
        ("C", 720, 390, 748, 379, 766, 392),
        ("C", 772, 418, 747, 449, 718, 459),
        ("Q", 674, 476, 631, 459),
        ("C", 604, 451, 582, 421, 582, 392), ("Z",),
    ], CREAM)
    # Eyelids carry the performance: level head, entirely closed eyes, tiny smile.
    shape([("M", 588, 357), ("C", 601, 375, 623, 380, 640, 363)], None, INK, 10)
    shape([("M", 707, 363), ("C", 724, 380, 746, 375, 759, 357)], None, INK, 10)
    shape([
        ("M", 661, 397), ("Q", 674, 393, 687, 397),
        ("Q", 686, 403, 674, 411), ("Q", 663, 404, 661, 397), ("Z",),
    ], CORAL, INK, 3)
    shape([("M", 674, 411), ("L", 674, 420)], None, INK, 4)
    shape([("M", 650, 420), ("Q", 660, 433, 674, 420),
           ("Q", 688, 433, 698, 420)], None, INK, 4)
    for commands in (
        [("M", 606, 404), ("L", 551, 393)],
        [("M", 607, 419), ("L", 551, 423)],
        [("M", 741, 404), ("L", 795, 393)],
        [("M", 740, 419), ("L", 795, 423)],
    ):
        shape(commands, None, INK, 4)
    # Tail curl and a single haunch arc stay subordinate to the calm face.
    shape([("M", 837, 736), ("Q", 831, 767, 812, 781)], None, INK, 6)
    shape([("M", 771, 710), ("Q", 795, 741, 784, 780)], None, ORANGE_SHADE, 7)


def encode_png(width, height, rgb):
    """Encode RGB PNG with a fixed Sub filter and no variable metadata."""
    if len(rgb) != width * height * 3:
        raise ValueError("RGB buffer size does not match image dimensions")

    def chunk(kind, payload):
        checksum = zlib.crc32(kind + payload) & 0xffffffff
        return struct.pack(">I", len(payload)) + kind + payload + struct.pack(">I", checksum)

    stride = width * 3
    filtered = bytearray((stride + 1) * height)
    for y in range(height):
        start = y * stride
        dest = y * (stride + 1)
        filtered[dest] = 1
        for x in range(stride):
            left = rgb[start + x - 3] if x >= 3 else 0
            filtered[dest + x + 1] = (rgb[start + x] - left) & 255
    header = struct.pack(">IIBBBBB", width, height, 8, 2, 0, 0, 0)
    return (b"\x89PNG\r\n\x1a\n" + chunk(b"IHDR", header) +
            chunk(b"IDAT", zlib.compress(filtered, 9)) + chunk(b"IEND", b""))


def render():
    canvas = Canvas()
    canvas.polygon([(0, 798), (SIZE, 798), (SIZE, SIZE), (0, SIZE)], FLOOR)
    draw_screen(canvas)
    draw_cat(canvas)
    return canvas.downsample()


def main():
    image = encode_png(SIZE, SIZE, render())
    if len(image) > 1_048_576:
        raise ValueError("Image exceeds the competition's one MiB gate")
    output = Path(os.environ.get("MAKEFUN_OUTPUT_DIR", "/output"))
    # Only chmod directories created by us; the existing /output mount is root-owned.
    missing = []
    ancestor = output
    while not ancestor.exists():
        missing.append(ancestor)
        ancestor = ancestor.parent
    for directory in reversed(missing):
        directory.mkdir(mode=0o755)
        directory.chmod(0o755)
    destination = output / "entry.png"
    destination.write_bytes(image)
    destination.chmod(0o644)
    print(f"entry.png: {SIZE}x{SIZE}, {len(image)} bytes")


if __name__ == "__main__":
    main()
