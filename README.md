# Learning Machines

[Open the offline lab](output/Learning-Machines.html) · [Read the illustrated guide](manuscript/README.md) · [Print the Hexapawn kit](output/pdf/Hexapawn-Tabletop-Kit.pdf)

Where does a machine store what it learns? In these three experiments you can point to the memory, predict a choice and see what changed after a mistake.

Download **Learning-Machines.html** from the `output` folder and open it in a modern browser. The experiments, fonts, illustrations, manuscript and printable kit all work offline. Both PDFs are available under **Lab guide**. The historical reading links open external sites.

## What the Matchbox Remembers

Take one red bead out of a matchbox. Why is blue more likely now? This illustrated introduction follows a single lost game from the board into the drawers. It goes on to explore how machines learn from examples, what practice leaves out and why two switches can defeat a single artificial neuron.

[Read on GitHub](manuscript/README.md) · [Print the 16-page PDF](output/pdf/What-the-Matchbox-Remembers.pdf) · [Download the editable Word edition](manuscript/What-the-Matchbox-Remembers.docx)

| Pages | Try it with the lab |
| --- | --- |
| 1–5 | Trace a MENACE loss, change a copy of the opening box and compare practice against two opponents. |
| 6–8 | Use cards #002 and #007 to see a lesson travel backward. Find out where a mechanical mouse stores its route. |
| 9–12 | Predict each perceptron correction and solve XOR with three units on paper. |
| 13–16 | Follow a weight into a pencil lead, a spring and a transistor. Design a test for unfamiliar handwriting and check the experiment totals. |

## A first session

| Experiment | What to do | What to look for |
| --- | --- | --- |
| MENACE | Play as O. At the end, select **Review changes** and open the first box. | A single outcome changes every color the machine selected during the game. |
| Hexapawn | Move your middle pawn first. Play until the machine loses. | Only its last selected bead disappears. Can you make it repeat that move? |
| Perceptron | Start with AND, press **Teach one** several times, then **Auto-train**. Switch to XOR and repeat. | The same three dials affect all four examples. Check the dividing line when a point changes sides. |

**Lab guide** gives a question for each experiment. **How it works** explains the current rules, model choices and sources. Audio starts muted. Set **Draw beads manually** under the game record to pause before the next machine move. Restart with this switch on to inspect the opening before the first draw.

### Experiment 1 · Predict a draw

1. Choose **Box library**, then **#001**. Select **Experiment with a copy**.
2. Enter one corner bead, two edge beads and seven center beads. Predict the center count in 100 draws. Make several runs. Each run replaces the bead after every draw and leaves the original box alone.
3. Return to the game. Run 100 practice games against the random opponent and record the opening odds. Repeat with the tactical opponent. A tactical player takes immediate wins and avoids immediate losses when possible.
4. Look at **Changed** in the library. Explain why an opening that became common against one opponent can fail against another.

Starting from a fresh box, each opening type has a 4 in 12 chance. A corner win adds three corner beads. Its new probability is 7/15, or about 46.7%. Each specific corner then has a 7/60 chance because the four rotations share one color.

### Experiment 2 · Build a machine

Print the [three US Letter pages](output/pdf/Hexapawn-Tabletop-Kit.pdf) single-sided. Gather 19 envelopes or small containers. Use the 47 numbered slips, or substitute colored beads. The six counters, position cards and recording sheet are included. The first exercise uses the same box #002 as the browser model. For a shorter exercise, use only that card and test its first reply before and after removing a losing slip.

### Experiment 3 · Move the boundary

Drag a dial horizontally or focus it and use the arrow keys. Try weights +1 and +1 and bias −2 for AND. Change just the bias to −1. Which rule does that implement? A score at or above zero gives 1. **Teach one** corrects a mistake by adding the target minus the prediction to the bias and the weights of the active inputs.

Changing the logic rule starts a fresh set of dials. The automatic run stops at four correct predictions or after 40 examples. The two positive XOR points are diagonally opposite, so a single line cannot separate them from both negative points.

## Modeling choices

- **MENACE** plays X first. The lab enumerates 304 positions by sharing rotations and reflections and skipping the forced last move. A color represents equivalent actions within its box. A random draw picks a color by bead count, then a square uniformly within that color. The first four machine turns start with 4, 3, 2 and 1 beads per color. A win adds 3, a draw adds 1 and a loss removes 1 per selected color. An empty box causes resignation. A depleted opening is automatically refilled to keep the experiment playable. See [Michie’s 1963 paper](https://gwern.net/doc/reinforcement-learning/model-free/1963-michie.pdf) for the reinforcement rules and [Oliver Child’s reconstruction](https://chalkdustmagazine.com/features/menace-machine-educable-noughts-crosses-engine/) for the 304-box layout.
- **Hexapawn** plays second. The lab folds all left/right reflections into 19 boxes. [Gardner’s account](https://bobson.ludost.net/copycrime/mgardner/gardner04.pdf#page=93) included five additional mirror copies for convenience. Each legal reply has one bead initially. A loss eliminates the final selected reply. An empty box makes the machine resign and removes the preceding selected bead.
- **Perceptron** models one adjustable threshold unit inspired by the [Smithsonian’s Mark I](https://americanhistory.si.edu/collections/object/nmah_334414). The display uses two binary inputs, a bias and a unit learning rate. It omits the original sensor array and association units.
- **Display and persistence.** A large tray shows a proportional sample of up to 30 beads. Draws and odds always use the exact counts. Each browser stores completed-game learning, summary counts, recent outcomes, and the current dials locally when storage is available. Browsers may handle storage differently for local files. Reloading begins a fresh board. Restart keeps the training. The trash icon clears just the selected machine after confirmation. The practice record includes human and simulated games.

## Develop the workspace

Edit `index.html`, `styles.css` and the source scripts directly. Open `index.html` to see local changes. No package install is needed to run the browser app. A development server is optional.

| File | Responsibility |
| --- | --- |
| `machines.js` | Enumerate legal positions, share symmetric boxes, sample moves, apply learning and update the threshold unit |
| `art.js` | Draw the matchboxes, marbles, pieces and icons as SVG |
| `app.js` | Manage games, practice sessions, the library, sample draws and local saves |
| `perceptron.js` | Render the dials, score, training examples and clipped decision boundary |
| `tools/tabletop.py` | Build the physical deck directly from the Hexapawn model |
| `tools/portable.cjs` | Bundle the HTML, scripts, styles, font licenses and both PDFs into one portable file |
| `tools/test-opponents.cjs` | Reproduce the manuscript's comparison by freezing MENACE after practice and playing 120,000 test games |
| `tools/manuscript.py` | Build the Word edition from the illustrated Markdown in `manuscript/` |

Use Node.js 20 or later for tests, the experiment and packaging. Both PDFs are already in `output/pdf`. No Python installation is needed for a regular HTML build.

```powershell
node --test tests/machines.test.cjs
node tools/test-opponents.cjs
node tools/portable.cjs
```

Run `python tools/tabletop.py` with Python 3 and ReportLab if the Hexapawn rules or IDs change. After editing the manuscript's Markdown or figures, run `python tools/manuscript.py` with Python 3 and python-docx, then export the Word edition to `output/pdf/What-the-Matchbox-Remembers.pdf` with heading bookmarks. Rebuild the portable HTML after changing the app or either PDF.

The tests check all reachable positions in both games, the worked games in the manuscript, sampled training outcomes, credit assignment, resignation, persistence and the behavior of the threshold unit. The optional local preview command is `python -m http.server 8171 --bind 127.0.0.1`.

The local fonts are [Space Grotesk](https://fontsource.org/fonts/space-grotesk), [Manrope](https://fontsource.org/fonts/manrope), [IBM Plex Mono](https://fontsource.org/fonts/ibm-plex-mono) and [Caveat](https://fontsource.org/fonts/caveat). Their licenses accompany the files in `assets/fonts` and the standalone build.

## Ideas for the next lab

- **A relay maze.** Let a visitor set walls, watch a mechanical mouse explore, then reveal the saved direction at each junction. Move one wall and see where the remembered route fails.
- **A second layer.** Feed two visible detectors into an output unit and solve the XOR task that stumps the single-unit prototype.
- **Controlled comparison.** Give two identical MENACE machines the same opponent. Change only the draw reward, freeze both sets of beads and compare performance against a separate opponent.
