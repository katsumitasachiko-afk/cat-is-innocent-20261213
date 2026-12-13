# cat-is-innocent-20261213

[![make.fun · u-ikancesi-one-image-the-cat-is-innocent-12088b7c](https://make.fun/badge/u-ikancesi-one-image-the-cat-is-innocent-12088b7c.svg)](https://make.fun/bounty/u-ikancesi-one-image-the-cat-is-innocent-12088b7c?utm_source=github&utm_medium=readme&utm_campaign=u-ikancesi-one-image-the-cat-is-innocent-12088b7c)
[![rank](https://make.fun/badge/u-ikancesi-one-image-the-cat-is-innocent-12088b7c/katsumitasachiko-afk/cat-is-innocent-20261213/rank.svg)](https://make.fun/bounty/u-ikancesi-one-image-the-cat-is-innocent-12088b7c/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-ikancesi-one-image-the-cat-is-innocent-12088b7c)
[![reward](https://make.fun/badge/u-ikancesi-one-image-the-cat-is-innocent-12088b7c/katsumitasachiko-afk/cat-is-innocent-20261213/reward.svg)](https://make.fun/bounty/u-ikancesi-one-image-the-cat-is-innocent-12088b7c?utm_source=github&utm_medium=readme&utm_campaign=u-ikancesi-one-image-the-cat-is-innocent-12088b7c)

**The Door Was Cat-Shaped.** An orange cat sits perfectly upright, eyes peacefully closed and front paws politely together, beside a paper room screen. The screen has an enormous ragged hole with precisely the cat's pointed ears, seated body, and curled tail. The torn silhouette is the entire accusation; the cat's expression supplies its entire defense. Bold cream, orange, and deep teal shapes keep this harmless paper-damage joke readable without captions.

## Run

Python 3.11 or newer; standard library only. There are no dependencies or assets to install.

```sh
python3 -P -s main.py
```

The default destination is `/output/entry.png`. To choose a writable local destination:

```sh
MAKEFUN_OUTPUT_DIR=./output python3 -P -s main.py
```

The program creates the destination directory if necessary and leaves `entry.png` readable with mode 0644. It works from any current working directory. It draws an RGB buffer at 1920 × 1920, reduces it to **960 × 960**, and encodes a complete RGB PNG with `struct` and `zlib`. The image is deterministically rendered with no network, fonts, external assets, clock, or randomness. The verified output is **37,124 bytes**, well below the 1,048,576-byte cap enforced by the program.

Two runs from `/` with `python3 -P -s` and separate output directories produced byte-identical images. Independent PNG decoding checked chunk CRCs, complete decompression, dimensions, and permissions. Both runs finished in under six seconds locally, using about 35 MB peak RSS on Python 3.12.3. The full image and an actual 192 × 192 thumbnail were inspected. The pinned Python 3.13 Docker sandbox was not available locally.

Output SHA-256:

```text
10e61107a6b55be2bd261154867f5accd8048082eaba883aa9f37adcf3724afb
```

Research and the eight-candidate comparison are in [RESEARCH.md](RESEARCH.md). Licensed under [MIT](LICENSE).
