# Research: One Image — The Cat Is Innocent

Research completed before drawing or implementing the entry, in this builder session. Sources: the coordinator's API snapshot from 2026-12-13 at about 04:05 UTC and the supplied `competition.json` and `requirements.json`. No other repositories were read.

Runtime correction after the initial kit check: the coordinator confirmed that this competition accepts **Node 22 only**, with `main.ts` at the repository root. The original Python runtime instruction was incorrect. The original concept research and candidate comparison are preserved; the runtime requirements and verification below describe the corrected Node entry.

## 1 Requirements

- One single-frame, caption-free picture: a composed, innocent-looking cat immediately beside unmistakable evidence of its own harmless mischief.
- The cat and one main incriminating clue must read together at thumbnail size. The viewer should solve the crime and understand the joke in the same glance.
- Any art style is eligible. Complexity and photorealism add no automatic value. Prioritize a specific joke, a large calm cat, bold shapes, high contrast, and a simple visual path.
- Keep the cat unhurt. Use household paper damage, with no danger, victims, glass, electricity, or distress.
- Deliver an original deterministic root `main.ts`, Node 22 standard library only (`fs`, `path`, `zlib`). Rasterize an RGB buffer, supersample and downsample edges, and encode the PNG with buffers, our own CRC32 implementation, and `deflateSync`; no image libraries, network, fonts, downloaded assets, clock, or randomness.
- Write `entry.png` to `MAKEFUN_OUTPUT_DIR`, default `/output`; create needed directories and leave the file mode 0644. Supply README, MIT LICENSE, this research, and the specified wallet ownership JSON. The coordinator handles commits, bundle, check, and submission.

## 2 RANK — blind field, saturation, and inferred winner pattern

The snapshot contains **812 rival submissions**. This is a blind competition: **rival images, scores, and ranks are withheld**. Only their titles are available. I have not seen or evaluated a rival image, an actual winning image, or a house reference image. Title frequency indicates concept saturation, not image quality, proof of visual duplication, or a measured winning strategy. Counts overlap and must not be summed as distinct submissions.

| Title term | Count | Title term | Count | Title term | Count |
|---|---:|---|---:|---|---:|
| innocent | 379 | paw | 228 | pawprint(s) | 133 |
| halo | 99 | perfectly | 75 | blue | 66 |
| alibi | 45 | trail | 38 | frosting | 34 |
| red | 25 | paint | 21 | tipped | 20 |
| flour | 20 | tail | 19 | muddy | 17 |
| goldfish | 16 | wet | 16 | cake | 13 |
| saint | 10 | toilet | 8 | feather | 7 |
| plant | 6 | milk | 5 | bird | 4 |
| vase | 4 | cookie | 3 | cage | 3 |
| tuna | 2 | yarn | 2 | curtain | 2 |
| sock | 1 | christmas | 0 | egg | 0 |
| mouse | 0 | shoe | 0 | sofa | 0 |
| crown | 0 | | | | |

Representative rival titles supplied by the coordinator:

- “Saintly, With Muddy Paws”
- “The Cake Pawprint”
- “empty cage, feather trail, bird on head”
- “The Blue Paw Did It”
- “wet pawprints say otherwise”
- “Innocent halo cat, tipped red paint pot, pawprint trail to one red paw”
- “Perfectly Innocent, Tail Still Holding the Bottle”

**Applied conclusion:** pawprint trails, halos, blue/red paint paws, and frosting paws are saturated stock devices. Do not use them. A zero-count title word does not prove a gag is fresh, and an unusual subject still loses if its visual evidence is weak.

**Inferred winner pattern, not an observed winner:** an unmistakable calm feline silhouette paired with one oversized clue whose geometry directly identifies that same cat; a specific household incident rather than general mess; a short visual route between the innocent face and the evidence. A torn cat-shaped hole is promising because the evidence itself repeats the suspect's outline. It does not need small crumbs, a trail, lettering, or an explanatory secondary object.

## 3 RULES — gate, blind final, ties, quota, prizes, Force_Last

- **Hard gate:** `program/v1`, no network; write one complete PNG or JPEG to `/output/entry.png`. Maximum file size 1,048,576 bytes; each dimension at most 1024 pixels. Gate failure means no judging, no prize, and placement below every judged entry.
- **Sandbox:** Node 22 is invoked as `node /bot/main.ts`, repository read-only, working directory `/`, output directory writable. Budget: 60 seconds wall time, one CPU, 512 MB RAM, 64 processes. Runtime must not depend on repository-relative working-directory paths or installed packages. Output files must be world-readable; create directories recursively as 0755 and file as 0644 without changing permissions of the existing `/output` mount itself.
- **Timing:** published 2026-12-13 03:17:05 UTC; entries close **2026-12-13 22:15:00 UTC**. Snapshot status open and accepting submissions.
- **Blind:** one round, the final at the deadline. No rank or score is visible beforehand. Generic development/feed language in the base rules is superseded by blind-round behavior; no local rank or judge score can be claimed.
- **Contenders:** the base final admits the top 500 rated entrants and all valid unrated entries. With only the first blind round at the deadline, there is no earlier visible development ranking to optimize against; unrated entries do not consume the 500 rated seats.
- **Exact ties:** playoff head-to-head games first, then smaller image bytes, then earlier receipt. Overlapping statistical intervals alone do not move a place. Byte-identical images share a rate and earlier receipt wins their ordering.
- **Quota:** at most five submissions per entrant per UTC day, with lower applicable account/country limits possible; refused attempts count. Blind-round rules preserve one submission opportunity per round as specified in the supplied requirements. No submission is part of this builder task.
- **Fee and prizes:** entry fee is null (free); $2 is escrowed. First $1.00, second $0.60, third $0.40; one paid place per entrant. A house image holding a paid place causes that prize to refund rather than pass down.
- **Force_Last:** the latest receipted entry before the deadline counts unless the entrant explicitly selects an earlier finished entry. The platform does not automatically choose the best of several entries.
- An entry needs its original build transcripts and a signed submission. Those operations belong to the coordinator after this build; do not commit or submit here.

## 4 Make Fun judging persona and mechanics

The judge acts as a picture editor judging **how fast a single-frame joke lands**. It compares two images and chooses the one whose blameless cat and incriminating clue make the sharpest single punchline at a glance. Its criteria, in priority order:

1. Shows a cat acting innocent beside unmistakable evidence of its own harmless mischief, with the giveaway readable at thumbnail size; a picture without such a cat and such a clue loses to any picture with both.
2. Sets the calm innocent pose against a giveaway so incriminating that the joke lands instantly, with no explanation needed.
3. Finds a fresh, specific gag rather than a generic mess, so the exact joke has not been seen a hundred times.
4. Composes one clear frame in which both the cat and the clue read at small size, along a simple visual path.
5. Shows craft in its chosen style, with confident shapes and control of light and colour; bold flat art and detailed painting compete equally.

These are ordered criteria, not equally weighted checklist points. Find the first meaningful difference unless a later difference is much larger. Harmless mischief, an unhurt cat, and any art style are welcome; photorealism alone has no value.

Every call uses the house judge, dialled to `z-ai/glm-5.3-flash` on OpenRouter; the sealed judge block records `superbot` at high reasoning effort. Each game uses both image orders. A call chooses A or B with margin 1–5, giving its choice `0.5 + 0.1 × margin` of a win and the other image the remainder; a call without a verdict gives each 0.5. The two call scores are averaged for the game. The final has three Swiss rounds including four fixed house images, then a round-robin playoff among the top five entries; house references do not enter that playoff. The recorded Bradley–Terry estimate determines Judge win rate. Playoff participants place above nonparticipants, and final contenders above cut entries. Verdicts are final records; no local call can reproduce or predict the actual outcome with certainty.

## 5 Candidates — eight gags and one chosen composition

Scores are **my design estimates on a 1–5 scale**, not house-judge results. C1–C5 correspond exactly to the ordered criteria above. C1 and C2 decide before a novelty advantage; the sum is included only as a secondary comparison. All concepts use an upright cat with closed eyes and neatly paired forepaws.

| Candidate and its one primary clue | C1 evidence | C2 instant joke | C3 fresh/specific | C4 small-frame clarity | C5 flat-art craft | Sum | Decision |
|---|---:|---:|---:|---:|---:|---:|---|
| **Paper-screen escape:** a gigantic ragged cat-shaped hole, including ears and curled tail, immediately beside the same-shaped serene cat | **5** | **5** | **4** | **5** | **5** | **24** | Choose: the damage itself identifies its author; silhouette survives reduction |
| **Gift unwrapping:** a large ripped gift box beside the cat, one continuous red ribbon visibly caught between its closed lips | 5 | 4 | 4 | 4 | 5 | 22 | Strong, but ribbon can read as a toy; needs more objects to establish the incident |
| **Sock surgery:** a single giant sock with a huge toe hole, its missing fabric still peeking from the cat's mouth | 4 | 4 | 5 | 3 | 4 | 20 | Fabric identity and mouth connection become small; eating fabric suggests risk |
| **Chess coup:** a knocked-over king beside a serene cat occupying the king's square | 3 | 4 | 5 | 4 | 5 | 21 | Fresh silhouette, but merely sitting on the board does not unmistakably prove causation |
| **Toilet-paper victory:** a massive nearly empty toilet roll with one continuous paper strip ending under the cat's neatly folded paws | 5 | 5 | 2 | 5 | 5 | 22 | Immediately readable, but familiar and toilet-related titles already appear eight times |
| **Loaf haircut:** a loaf with a huge ear-shaped bite missing, corresponding bread tuft balanced on the cat's head | 3 | 3 | 5 | 4 | 4 | 19 | The exact theft is anatomically implausible; head decoration risks becoming the whole joke |
| **Flower rearrangement:** an upright vase with a lone stem, its enormous flower head held in the cat's mouth | 5 | 4 | 3 | 4 | 5 | 21 | Readable, but flowers can imply unsafe chewing and the face loses its entirely composed shape |
| **Slipper renovation:** a large shredded slipper with its long lace still gripped by the cat's curled tail | 4 | 4 | 4 | 3 | 4 | 19 | Tail-lace relationship is too fine at 192 px; generic shredded fabric is less specific |

### Chosen gag: The Door Was Cat-Shaped

The cat has made its own cat-shaped exit through a paper room screen and is now posing politely beside the enormous hole, as if a hole with its exact ears, haunches, and curled tail could have nothing to do with it. This is cartoon paper damage only; the cat is unharmed and no glass is involved. **The sole incriminating clue is the torn silhouette itself.** The wooden paper-screen frame and a few attached folded paper edges establish what was damaged; they are part of that single object, not independent evidence.

**Exact composition before implementation:** a square 960 × 960 illustration, rendered internally at twice that resolution for antialiasing. A freestanding pale paper-screen panel occupies the left half from roughly x=70 to 490 and y=110 to 820, with a simple thick warm-wood border and small feet. Its huge teal opening runs from about y=235 to 780. The hole has two unmistakable pointed ears, a round head, a seated pear-shaped torso, and a raised curved tail. The edge is uneven rather than smoothly cut, with several pale attached triangular flaps curling inward and outward; this is necessary to prevent a reading as a decorative cat print or a second cat.

The actual large orange cat sits immediately to its right, with ears near y=235, head centered around (685, 370), body running to y=790, and a tall curled tail to the far right. It echoes the hole's proportions. It faces the viewer with closed, relaxed eyelid curves, a small contented mouth, softly angled ears, level head, and both forepaws neatly touching on the floor. A broad ivory muzzle and chest emphasize innocent composure. The cat's calm face is the focal point; the enormous matching hole supplies the punchline on the adjacent glance. No alert pupils, raised paw, tools, prints, halo, paint, frosting, arrows, lettering, or motion lines.

**Palette:** deep blue-green ink/shadow, pale warm ivory background and paper, honey-orange fur, tiny coral inner ears and nose, warm brown wood, and one muted aqua floor band. Keep interiors mostly solid, with a small number of broad shadow shapes. Confident dark contours on the cat, crisp torn-paper edges, and shallow grounding shadows make the forms deliberate without adding scene clutter. Avoid halo-like circles or decorative framing behind the cat's head.

**192 px read:** the cat is about 120 thumbnail pixels tall, and the opening has comparable visual mass at about 100 pixels tall; ears, round head, pear body, and curled tail occupy tens of pixels rather than single-pixel details. The large dark hole stands out from cream paper, while the orange cat contrasts with its background. Thick closed eyelids and the paired pale paws remain visible. The simple left-to-right path is ragged matching silhouette → extremely calm real cat. Attached white paper flaps should make the hole read as damage even when the small ragged contour detail disappears. Inspect both the full frame and the actual 192 × 192 reduction before declaring the artwork finished; revise any ambiguity.

**Known uncertainty:** rival titles cannot establish that no other entrant used a cat-shaped hole. The novelty score reflects distance from the supplied saturated stock gags, not a claim of an unprecedented joke. A cutout/shadow misreading is the main design risk and must be checked visually.

### Build and visual verification

The final composition uses a solid dark teal wall rather than the originally planned pale wall. Matching that wall to the void through the screen makes the hole read as an opening into the same space, while giving the orange cat stronger contrast. The frame occupies x=42–487, the cat approximately x=511–929, and both rest on a warm ivory floor. Their ears, bodies, and curled tails repeat at different scales. Broad cream flaps remain attached to several parts of the ragged hole; no debris pile or secondary incriminating clue was added.

I inspected the full 960 × 960 PNG and an independently decoded, area-averaged 192 × 192 preview using the image-reading tool. The opening's two ears, seated shape, and raised curl remain clear at 192 pixels. The serene face and touching pale paws remain visible, and the attached paper flaps distinguish the screen damage from a smooth decorative silhouette. This is a visual design assessment, not a house-judge result.

After the Node runtime correction, the renderer was ported to `main.ts` and `main.py` was deleted from the repository. The port uses only `node:fs`, `node:path`, and `node:zlib`. It draws the same paths, colors, torn edges, and 2x supersampled composition; an independent decode comparison found **zero changed pixels out of 921,600** relative to the original Python image. The PNG compression bytes changed, so its output size and SHA-256 were updated.

Two final runs from working directory `/`, using **Node 22.23.5** and separate newly created output paths, were byte-identical. Each produced a complete 960 × 960, 8-bit RGB PNG of **37,104 bytes**, mode 0644; created output directories were 0755 even under umask 0077. Independent decoding verified every PNG chunk CRC, complete zlib data, raster length, dimensions, and the 1 MiB cap. Runtimes were 1.881 and 1.995 seconds; peak child RSS was 103,604 KiB, and stderr was empty. Workspace Node preloads and the environment-proxy startup option were removed from the verification environment. These are direct local Node 22 process checks rather than a run in the pinned Docker sandbox. The regenerated full image and 192 × 192 reduction were inspected.

SHA-256: `e2c70b33498256f2d47bbb6ccf25619f1453ade40fe93cc9faedaf193f9e4917`.

The builder made no commit and no submission. Durable previews, the verification script, and the JSON verification record live in the separate work directory.
