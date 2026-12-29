"""Turn the illustrated Markdown manuscript into an editable Word edition.

Run from the repository root with Python 3 and python-docx. The source uses
one paragraph per line and one short, illustrated lesson per main heading.
Export the result to PDF with heading bookmarks enabled.
"""
from pathlib import Path
import re
from urllib.parse import urljoin

from docx import Document
from docx.enum.style import WD_STYLE_TYPE
from docx.enum.table import WD_TABLE_ALIGNMENT
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.oxml import OxmlElement
from docx.oxml.ns import qn
from docx.opc.constants import RELATIONSHIP_TYPE as RT
from docx.shared import Inches, Pt, RGBColor

ROOT = Path(__file__).resolve().parents[1]
BOOK = ROOT / "manuscript"
GITHUB = "https://github.com/iansoliven/ArtificialIyIntelligent/blob/main/manuscript/"
TITLE = "What the Matchbox Remembers"
FONT = "Times New Roman"
BLACK = RGBColor.from_string("000000")
INK = RGBColor.from_string("185D55")


def element(name, **attrs):
    obj = OxmlElement("w:" + name)
    for key, value in attrs.items():
        obj.set(qn("w:" + key), str(value))
    return obj


def prepare(doc):
    meta = doc.core_properties
    meta.title = TITLE
    meta.author = "Learning Machines"
    meta.subject = "A first encounter with machine learning"
    meta.comments = ""
    meta.last_modified_by = ""
    meta.keywords = "MENACE, Hexapawn, perceptron, machine learning"
    section = doc.sections[0]
    section.page_height, section.page_width = Inches(11), Inches(8.5)
    section.top_margin = section.bottom_margin = Inches(1)
    section.left_margin = section.right_margin = Inches(1)
    section.footer_distance = Inches(.51)
    for name, size in (("Normal", 12), ("Title", 19), ("Subtitle", 14),
                       ("Heading 1", 15), ("Heading 2", 13), ("Footer", 11),
                       ("Figure", 12), ("Figure note", 11), ("Cell", 11.5)):
        if name not in doc.styles:
            doc.styles.add_style(name, WD_STYLE_TYPE.PARAGRAPH).base_style = doc.styles["Normal"]
        style = doc.styles[name]
        style.font.name = FONT
        style.font.size = Pt(size)
        style.font.color.rgb = BLACK
        style.font.italic = name == "Subtitle"
        style.font.bold = name in ("Title", "Heading 1", "Heading 2")
        rpr = style.element.get_or_add_rPr()
        for attr in list(rpr.rFonts.attrib):
            if "theme" in attr.lower():
                del rpr.rFonts.attrib[attr]
        for prop in ("spacing", "kern"):
            for node in rpr.findall(qn("w:" + prop)):
                rpr.remove(node)
        fmt = style.paragraph_format
        fmt.space_before = Pt(10 if name == "Heading 2" else 0)
        fmt.space_after = Pt(0 if name in ("Footer", "Cell") else 6)
        fmt.line_spacing = 1 if name in ("Figure", "Cell") else 1.16
        fmt.widow_control = True
        if name in ("Title", "Subtitle", "Figure", "Footer"):
            fmt.alignment = WD_ALIGN_PARAGRAPH.CENTER
        if name in ("Heading 1", "Heading 2", "Subtitle", "Title"):
            fmt.keep_with_next = True
        for border in style.element.findall(".//" + qn("w:pBdr")):
            border.getparent().remove(border)
    doc.styles["Heading 1"].paragraph_format.page_break_before = True
    foot = section.footer.paragraphs[0]
    foot.style = "Footer"
    field = element("fldSimple", instr="PAGE")
    foot._p.append(field)
    doc.settings.element.append(element("doNotAutoCompressPictures"))


# The manuscript uses inline emphasis, links and a single literal command.
MARKUP = re.compile(r"(\[[^]]+\]\([^)]+\)|\*\*[^*]+\*\*|\*[^*]+\*|`[^`]+`)")


def inline(paragraph, text):
    for token in MARKUP.split(text):
        if token.startswith("[") and "](" in token:
            label, href = token[1:-1].split("](", 1)
            url = urljoin(GITHUB, href)
            link = element("hyperlink")
            link.set(qn("r:id"), paragraph.part.relate_to(url, RT.HYPERLINK, is_external=True))
            run = paragraph.add_run(label)
            run.font.color.rgb = INK
            run.underline = True
            link.append(run._r)
            paragraph._p.append(link)
        elif token.startswith("**"):
            paragraph.add_run(token[2:-2]).bold = True
        elif token.startswith("*"):
            paragraph.add_run(token[1:-1]).italic = True
        elif token.startswith("`"):
            paragraph.add_run(token[1:-1]).bold = True
        elif token:
            paragraph.add_run(token)


def tabulate(doc, lines):
    data = [[s.strip() for s in row.strip("|").split("|")] for row in lines]
    align = [v.endswith(":") for v in data.pop(1)]
    cols = len(align)
    widths = {4: [1.625] * 4, 5: [1.5, 1.4, 1.2, 1.2, 1.2],
              6: [1.31, .79, .66, 1.43, 1.43, .88]}[cols]
    table = doc.add_table(rows=len(data), cols=cols)
    table.alignment = WD_TABLE_ALIGNMENT.CENTER
    table.autofit = False
    props = table._tbl.tblPr
    borders = element("tblBorders")
    for side in ("top", "bottom", "left", "right", "insideH", "insideV"):
        borders.append(element(side, val="single", sz=5, color="D9D9D9"))
    props.append(borders)
    margins = element("tblCellMar")
    for side, twips in zip(("top", "bottom", "left", "right"), (55, 55, 85, 85)):
        margins.append(element(side, w=twips, type="dxa"))
    props.append(margins)
    for column, width in zip(table.columns, widths):
        column.width = Inches(width)
    for i, (values, row) in enumerate(zip(data, table.rows)):
        tr = row._tr.get_or_add_trPr()
        tr.append(element("cantSplit"))
        if i == 0:
            tr.append(element("tblHeader"))
        for j, (value, cell) in enumerate(zip(values, row.cells)):
            cell.width = Inches(widths[j])
            cell._tc.get_or_add_tcPr().append(element("shd", fill=(
                "E5EAE9" if not i else "F5F8F6" if i % 2 == 0 else "FFFFFF")))
            p = cell.paragraphs[0]
            p.style = "Cell"
            p.paragraph_format.keep_with_next = i < len(data) - 1
            if align[j]:
                p.alignment = WD_ALIGN_PARAGRAPH.RIGHT
            p.add_run(value).bold = not i


def build():
    doc = Document()
    prepare(doc)
    prev = ""
    paragraphs = (BOOK / "README.md").read_text(encoding="utf-8").strip().split("\n\n")
    for i, text in enumerate(paragraphs):
        if text.startswith("# "):
            assert text[2:] == TITLE
            doc.add_paragraph(TITLE, "Title")
        elif i == 1:
            doc.add_paragraph(text.strip("*"), "Subtitle")
        elif text.startswith("## "):
            doc.add_heading(text[3:], 1)
        elif text.startswith("### "):
            doc.add_heading(text[4:], 2)
        elif text.startswith("!["):
            description, source = text[2:-1].split("](", 1)
            p = doc.add_paragraph(style="Figure")
            pic = p.add_run().add_picture(str(BOOK / source), width=Inches(6.5))
            pic._inline.docPr.set("descr", description)
        elif text.startswith("|"):
            tabulate(doc, text.splitlines())
        else:
            note = text.startswith("*Each percentage")
            p = doc.add_paragraph(style="Figure note" if note else "Normal")
            if prev.startswith("|"):
                p.paragraph_format.space_before = Pt(8)
            inline(p, text[1:-1] if note else text)
        prev = text
    doc.save(BOOK / (TITLE.replace(" ", "-") + ".docx"))


if __name__ == "__main__":
    build()
