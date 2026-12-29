from pathlib import Path
import re
from docx import Document
from docx.enum.table import WD_TABLE_ALIGNMENT, WD_CELL_VERTICAL_ALIGNMENT
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.oxml import OxmlElement
from docx.oxml.ns import qn
from docx.shared import Inches, Pt, RGBColor

src = Path(r'C:\Users\Daniel\Downloads\solicitud-servicios-cf-enero-2027-borrador (1).md')
out = Path(r'D:\Mbrion\1\SDD 2\booking\output\documentos\solicitud-servicios-cf-enero-2027-borrador.docx')
out.parent.mkdir(parents=True, exist_ok=True)
doc = Document()
section = doc.sections[0]
section.top_margin = section.bottom_margin = Inches(1)
section.left_margin = section.right_margin = Inches(1)
section.page_width, section.page_height = Inches(8.5), Inches(11)
for name in ('Normal', 'Title', 'Heading 1', 'Heading 2', 'List Number'):
    style = doc.styles[name]
    style.font.name = 'Times New Roman'
    style.font.color.rgb = RGBColor(0, 0, 0)
    style.font.size = Pt(12 if name == 'Normal' else 18 if name == 'Title' else 15 if name.startswith('Heading') else 12)
    style.paragraph_format.space_after = Pt(5)
    style.paragraph_format.line_spacing = 1.1
doc.styles['Heading 1'].paragraph_format.keep_with_next = True
for border in doc.styles['Title'].element.xpath('./w:pPr/w:pBdr/w:bottom'):
    border.set(qn('w:val'), 'nil')

def add_markdown(paragraph, text):
    parts = re.split(r'(\*\*[^*]+\*\*|`[^`]+`)', text)
    for part in parts:
        if part.startswith('**') and part.endswith('**'):
            run = paragraph.add_run(part[2:-2]); run.bold = True
        elif part.startswith('`') and part.endswith('`'):
            paragraph.add_run(part[1:-1])
        else:
            paragraph.add_run(part)

def shade(cell, fill):
    tcpr = cell._tc.get_or_add_tcPr()
    shd = tcpr.find(qn('w:shd'))
    if shd is None:
        shd = OxmlElement('w:shd'); tcpr.append(shd)
    shd.set(qn('w:fill'), fill)

def table_borders(table):
    tblpr = table._tbl.tblPr
    borders = OxmlElement('w:tblBorders')
    for side in ('top', 'left', 'bottom', 'right', 'insideH', 'insideV'):
        e = OxmlElement('w:' + side); e.set(qn('w:val'), 'single'); e.set(qn('w:sz'), '4'); e.set(qn('w:color'), 'D9D9D9'); borders.append(e)
    tblpr.append(borders)

lines = src.read_text(encoding='utf-8').splitlines()
i = 0
while i < len(lines):
    line = lines[i].strip()
    if not line:
        i += 1; continue
    if line.startswith('# '):
        p = doc.add_paragraph(style='Title'); add_markdown(p, line[2:])
    elif line.startswith('## '):
        p = doc.add_paragraph(style='Heading 1'); add_markdown(p, line[3:])
    elif line.startswith('|'):
        rows = []
        while i < len(lines) and lines[i].strip().startswith('|'):
            cells = [x.strip() for x in lines[i].strip().strip('|').split('|')]
            if not all(re.fullmatch(r':?-+:?', c.replace(' ', '')) for c in cells): rows.append(cells)
            i += 1
        table = doc.add_table(rows=0, cols=4)
        table.alignment = WD_TABLE_ALIGNMENT.CENTER
        table.autofit = False
        widths = [0.35, 2.00, 1.95, 2.20]
        for col, width in zip(table.columns, widths): col.width = Inches(width)
        table_borders(table)
        for row_index, values in enumerate(rows):
            row = table.add_row()
            if row_index == 0:
                repeat = OxmlElement('w:tblHeader'); repeat.set(qn('w:val'), 'true'); row._tr.get_or_add_trPr().append(repeat)
            for col_index, (cell, value) in enumerate(zip(row.cells, values)):
                cell.width = Inches(widths[col_index]); cell.vertical_alignment = WD_CELL_VERTICAL_ALIGNMENT.TOP
                if row_index == 0: shade(cell, '173C55')
                elif row_index % 2 == 0: shade(cell, 'F1F4F6')
                p = cell.paragraphs[0]; p.paragraph_format.space_after = Pt(2); p.paragraph_format.line_spacing = 1.0
                add_markdown(p, value)
                for run in p.runs:
                    run.font.name = 'Times New Roman'; run.font.size = Pt(9)
                    if row_index == 0: run.bold = True; run.font.color.rgb = RGBColor(255, 255, 255)
        doc.add_paragraph().paragraph_format.space_after = Pt(0)
        continue
    elif re.match(r'^\d+\. ', line):
        p = doc.add_paragraph(style='List Number'); add_markdown(p, re.sub(r'^\d+\.\s+', '', line))
    else:
        p = doc.add_paragraph(); add_markdown(p, line)
    i += 1

footer = section.footer.paragraphs[0]
footer.alignment = WD_ALIGN_PARAGRAPH.CENTER
field = OxmlElement('w:fldSimple'); field.set(qn('w:instr'), 'PAGE'); footer._p.append(field)
doc.save(out)
print(out)
print(f'Tablas: {len(doc.tables)}; filas de datos: {sum(len(t.rows)-1 for t in doc.tables)}')
