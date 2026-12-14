"""Build a three-page physical Hexapawn activity from the live move library."""
from pathlib import Path
from subprocess import check_output
import json

from reportlab.lib.colors import HexColor
from reportlab.lib.pagesizes import letter
from reportlab.lib.utils import simpleSplit
from reportlab.pdfgen.canvas import Canvas

ROOT = Path(__file__).resolve().parents[1]
DEST = ROOT / "output" / "pdf" / "Hexapawn-Tabletop-Kit.pdf"
DEST.parent.mkdir(exist_ok=True, parents=True)
POSITIONS = json.loads(check_output(["node", "-e", """
const {Matchboxes,coord} = require('./machines');
const m = new Matchboxes('hexapawn');
console.log(JSON.stringify([...m.boxes.values()].map(b => ({
    id:b.id, turn:b.turn, board:b.board,
    moves:b.options.map(([a]) => [coord(a.from),coord(a.to)])
}))));
"""], cwd=ROOT))
assert len(POSITIONS) == 19 and sum(len(b["moves"]) for b in POSITIONS) == 47

W, H = letter
pdf = Canvas(str(DEST), pagesize=letter, invariant=1)
pdf.setTitle("Hexapawn | A tabletop learning machine")
pdf.setAuthor("Learning Machines")
INK, SLATE, RED = "#202925", "#20493f", "#cf4021"
PALE, LINE, GRAY = "#f3f4ed", "#c8cec3", "#515e56"
F, B, MONO = "Helvetica", "Helvetica-Bold", "Courier-Bold"
COLORS = ["#cf4021", "#2063a7", "#b36c04", "#15765b"]


def label(x, top, s, size=11, face=F, color=INK, anchor="left"):
    pdf.setFillColor(HexColor(color))
    pdf.setFont(face, size)
    func = {"left": pdf.drawString, "mid": pdf.drawCentredString, "right": pdf.drawRightString}[anchor]
    func(x, H-top, s)


def para(x, y, s, width=244, size=10.7, leading=14.5):
    for n, line in enumerate(simpleSplit(s, F, size, width)):
        label(x, y+n*leading, line, size)


def line(x, y, x2, y2, color=LINE, weight=.8, dash=False):
    pdf.setLineWidth(weight)
    pdf.setStrokeColor(HexColor(color))
    pdf.setDash([2.8, 2.8] if dash else [])
    pdf.line(x, H-y, x2, H-y2)
    pdf.setDash([])


def rect(x, y, w, h, fill, stroke=None, radius=0, dash=False):
    pdf.setLineWidth(.75)
    pdf.setDash([3, 2.5] if dash else [])
    if fill:
        pdf.setFillColor(HexColor(fill))
    if stroke:
        pdf.setStrokeColor(HexColor(stroke))
    pdf.roundRect(x, H-y-h, w, h, radius, stroke=int(bool(stroke)), fill=int(bool(fill)))
    pdf.setDash([])


def disk(x, y, r, player):
    pdf.setLineWidth(r*.16)
    pdf.setFillColor(HexColor(SLATE if player == 1 else "#ffffff"))
    pdf.setStrokeColor(HexColor(SLATE))
    pdf.circle(x, H-y, r, stroke=1, fill=1)


def page(n, title):
    label(36, 38, "LEARNING MACHINES   /   TABLETOP LAB", 10.5, MONO, RED)
    label(W-36, 38, f"HEXAPAWN     {n} / 3", 10.5, MONO, GRAY, "right")
    line(36, 49, W-36, 49)
    label(36, 83, title, 28, B)


def board(x, y, cell, pieces):
    small = cell < 30
    font = 8 if small else 13
    for i in range(3):
        label(x + (i+.5)*cell, y-4 if small else y-8, "ABC"[i], font, MONO, GRAY, "mid")
        label(x-(8 if small else 14), y+(i+.5)*cell + font*.32, str(i+1), font, MONO, GRAY, "mid")
    for index, v in enumerate(pieces):
        r, col = divmod(index, 3)
        a, b = x + col*cell, y + r*cell
        rect(a, b, cell, cell, PALE if index % 2 == 0 else "#ffffff", "#99a79b")
        if v:
            disk(a + cell/2, b + cell/2, cell*.3, v)


def instructions():
    page(1, "Build a matchbox learner")
    para(36, 106, "Make a machine that learns by discarding a single losing move. Use this board, the six counters below, "
         "the cards on pages 2 and 3, and 19 small containers or envelopes.", 530, 12, 16)
    label(38, 160, "01   SET UP", 11, MONO, RED)
    para(38, 179, "Cut out the cards and their numbered slips. Give each card its own container. Put its slips inside, numbers face down.", 251)
    label(330, 160, "02   PLAY", 11, MONO, RED)
    para(330, 179, "Put the three solid counters on row 1 and the three hollow counters on row 3. You play the hollow counters and move first.", 246)
    board(58, 264, 71, [0]*9)
    disk(64, 239, 5, 1)
    label(76, 243, "Machine moves down", 10.5, B, SLATE)
    disk(64, 492, 5, 2)
    label(76, 496, "You move up", 10.5, B, SLATE)

    label(330, 240, "Take turns", 13, B)
    para(330, 257, "Move one square forward into an empty square, or diagonally forward to capture an opponent. Reach the far row, take all opposing pieces or leave the other side unable to move to win.", 246)
    label(330, 331, "Run the machine", 13, B)
    para(330, 348, "After your move, find the card showing the board. Check its left-right mirror too. Draw one slip at random and make the matching move. If mirrored, swap A and C in both coordinates. Leave the slip beside its card.", 246)
    label(330, 435, "Teach it", 13, B)
    para(330, 452, "After a machine loss, discard only its last drawn slip. If a container is empty, it resigns and loses its previous slip. Return every other slip. After a machine win, return them all.", 246)
    rect(36, 521, 540, 78, PALE, radius=8)
    label(50, 541, "Try one round with box #002", 12, B, SLATE)
    para(50, 558, "Move B3 to B2. For this test, choose slip 1 on card #002. The machine moves A1 to A2. Capture C1 from B2 to win. Discard slip 1. Next time the machine sees this board, each remaining choice has a 1 in 3 chance.", 512, 10.7, 14.2)
    label(36, 626, "03   TEST THE CHANGE", 11, MONO, RED)
    label(36, 644, "Record the machine's wins (W) and losses (L). What changes if you always open in the center?", 10.5)
    for i in range(15):
        x = 36 + i*36
        rect(x, 656, 36, 32, None, LINE)
        label(x+4, 666, str(i+1), 8, MONO, GRAY)
    line(36, 706, 576, 706, GRAY, dash=True)
    label(36, 728, "CUT OUT SIX COUNTERS", 10, MONO, SLATE)
    label(36, 744, "Or use two sets of coins.", 10)
    for i in range(6):
        x = 260+i*55
        rect(x, 713, 43, 43, None, GRAY, dash=True)
        disk(x+21.5, 734.5, 14, 1 if i < 3 else 2)
    pdf.showPage()


def card(x, y, data):
    rect(x, y, 259, 114, None, "#819083", dash=True)
    label(x+10, y+16, f"#{data['id']:03d}", 12, MONO, SLATE)
    label(x+107, y+16, f"MACHINE TURN {data['turn']}", 9, MONO, GRAY)
    board(x+21, y+32, 24, data['board'])
    for i, (start, end) in enumerate(data["moves"]):
        mid = y + 34 + 21*i
        color = COLORS[i]
        rect(x+107, mid-7, 15, 15, color, radius=7.5)
        label(x+114.5, mid+4.1, str(i+1), 10.4, B, "#ffffff", "mid")
        label(x+130, mid+4, start, 12, MONO)
        line(x+150, mid, x+169, mid, GRAY, 1.2)
        line(x+164, mid-3, x+169, mid, GRAY, 1.2)
        line(x+164, mid+3, x+169, mid, GRAY, 1.2)
        label(x+175, mid+4, end, 12, MONO)
        # Each slip is exactly the same shape. Use no color as the only cue.
        rect(x+210, mid-10.5, 40, 21, None, GRAY, dash=True)
        label(x+230, mid+4, str(i+1), 12, MONO, INK, "mid")


def deck(n, cards):
    page(n, f"Position cards   /   {cards[0]['id']:02d} to {cards[-1]['id']:02d}")
    label(36, 104, "Cut along dashed lines. Each arrow gives a starting square and a destination. Draw one slip per turn.", 10.8)
    for i, data in enumerate(cards):
        card(36+(i % 2)*281, 121+(i//2)*123, data)
    if n == 3:
        rect(317, 613, 259, 114, PALE, radius=7)
        label(331, 636, "Inventory", 13, B, SLATE)
        para(331, 654, "19 cards and 47 slips. To use beads, replace each numbered slip with the color beside its move. Keep one color per number across the deck.", 227, 10.5, 14)
        label(331, 711, "1 red     2 blue     3 yellow     4 green", 9.4, B)
    label(36, 754, "Adapted from Martin Gardner, A Matchbox Game-Learning Machine. This deck shares mirrored positions.", 9.2, F, GRAY)
    pdf.showPage()


instructions()
deck(2, POSITIONS[:10])
deck(3, POSITIONS[10:])
pdf.save()
print(DEST)
