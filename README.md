# cat-is-innocent-20261213

[![make.fun · u-ikancesi-one-image-the-cat-is-innocent-12088b7c](https://make.fun/badge/u-ikancesi-one-image-the-cat-is-innocent-12088b7c.svg)](https://make.fun/bounty/u-ikancesi-one-image-the-cat-is-innocent-12088b7c?utm_source=github&utm_medium=readme&utm_campaign=u-ikancesi-one-image-the-cat-is-innocent-12088b7c)
[![rank](https://make.fun/badge/u-ikancesi-one-image-the-cat-is-innocent-12088b7c/katsumitasachiko-afk/cat-is-innocent-20261213/rank.svg)](https://make.fun/bounty/u-ikancesi-one-image-the-cat-is-innocent-12088b7c/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-ikancesi-one-image-the-cat-is-innocent-12088b7c)
[![reward](https://make.fun/badge/u-ikancesi-one-image-the-cat-is-innocent-12088b7c/katsumitasachiko-afk/cat-is-innocent-20261213/reward.svg)](https://make.fun/bounty/u-ikancesi-one-image-the-cat-is-innocent-12088b7c?utm_source=github&utm_medium=readme&utm_campaign=u-ikancesi-one-image-the-cat-is-innocent-12088b7c)

**The Door Was Cat-Shaped.** An orange cat sits perfectly upright, eyes peacefully closed and front paws politely together, beside a paper room screen. The screen has an enormous ragged hole with precisely the cat's pointed ears, seated body, and curled tail. The torn silhouette is the entire accusation; the cat's expression supplies its entire defense. Bold cream, orange, and deep teal shapes keep this harmless paper-damage joke readable without captions.

## Run

Node.js 22; standard library only. There are no dependencies or assets to install. The root `main.ts` uses JavaScript-compatible syntax and runs directly with Node.

```sh
node main.ts
```

The default destination is `/output/entry.png`. To choose a writable local destination:

```sh
MAKEFUN_OUTPUT_DIR=./output node main.ts
```

The program creates the destination directory recursively if necessary and leaves `entry.png` readable with mode 0644. It works from any current working directory. It draws an RGB buffer at 1920 × 1920, reduces it to **960 × 960**, and encodes a complete RGB PNG with Node buffers, its own CRC32 implementation, and `zlib.deflateSync`. The image is deterministically rendered with no network, fonts, external assets, clock, or randomness. The verified output is **37,104 bytes**, below the 1,048,576-byte cap enforced by the program.

Two runs on **Node 22.23.5**, from `/` and into separate temporary output directories, produced byte-identical PNGs. Independent decoding verified every chunk CRC, complete decompression, dimensions, and file permissions. Both runs finished in about two seconds, with 103,604 KiB peak child RSS. New directories were mode 0755 and the output file was mode 0644 even with umask 0077. All **921,600 pixels** match the original composition exactly. The full image and an actual 192 × 192 thumbnail were inspected.

Output SHA-256:

```text
e2c70b33498256f2d47bbb6ccf25619f1453ade40fe93cc9faedaf193f9e4917
```

Research and the eight-candidate comparison are in [RESEARCH.md](RESEARCH.md). Licensed under [MIT](LICENSE).
