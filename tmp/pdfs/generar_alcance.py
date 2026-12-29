from pathlib import Path
import re
from xml.sax.saxutils import escape
import fitz
from reportlab.lib import colors
from reportlab.lib.enums import TA_LEFT
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import ParagraphStyle
from reportlab.lib.units import mm
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle, CondPageBreak

root = Path(r'D:\Mbrion\1\SDD 2\booking')
source = Path(r'C:\Users\Daniel\.codex\attachments\d75f64a0-50c4-4b61-b1e9-f500c8180551\Pasted text.txt')
output = root / 'output' / 'pdf' / 'solicitud-servicios-externos-alcance-completo.pdf'
output.parent.mkdir(parents=True, exist_ok=True)
pdfmetrics.registerFont(TTFont('Arial', r'C:\Windows\Fonts\arial.ttf'))
pdfmetrics.registerFont(TTFont('Arial-Bold', r'C:\Windows\Fonts\arialbd.ttf'))
pdfmetrics.registerFont(TTFont('Arial-Italic', r'C:\Windows\Fonts\ariali.ttf'))
pdfmetrics.registerFont(TTFont('Arial-BoldItalic', r'C:\Windows\Fonts\arialbi.ttf'))
pdfmetrics.registerFontFamily('Arial', normal='Arial', bold='Arial-Bold', italic='Arial-Italic', boldItalic='Arial-BoldItalic')
blue = colors.HexColor('#143C5B')
teal = colors.HexColor('#007E87')
gray = colors.HexColor('#415465')
styles = {
    'title': ParagraphStyle('title', fontName='Arial-Bold', fontSize=19, leading=23, textColor=blue, spaceAfter=8),
    'heading': ParagraphStyle('heading', fontName='Arial-Bold', fontSize=12, leading=15, textColor=blue, spaceBefore=11, spaceAfter=7),
    'body': ParagraphStyle('body', fontName='Arial', fontSize=9, leading=13, textColor=gray, spaceAfter=7),
    'meta': ParagraphStyle('meta', fontName='Arial', fontSize=9, leading=13, textColor=gray, spaceAfter=3),
    'cell': ParagraphStyle('cell', fontName='Arial', fontSize=8, leading=10, textColor=colors.HexColor('#263B4A')),
    'header': ParagraphStyle('header', fontName='Arial-Bold', fontSize=8, leading=10, textColor=colors.white),
}

def inline(s):
    s = escape(s.strip()).replace('–', '-').replace('—', '-')
    s = re.sub(r'\*\*(.+?)\*\*', r'<b>\1</b>', s)
    s = re.sub(r'(?<!\*)\*([^*]+)\*(?!\*)', r'<i>\1</i>', s)
    s = re.sub(r'`([^`]+)`', r'<font name="Arial">\1</font>', s)
    return s

lines = source.read_text(encoding='utf-8').splitlines()
story = []
i = 0
while i < len(lines):
    line = lines[i].strip()
    if not line:
        i += 1
        continue
    if line.startswith('# '):
        story.append(Paragraph(inline(line[2:]), styles['title']))
    elif line.startswith('## '):
        story.append(CondPageBreak(40*mm))
        story.append(Paragraph(inline(line[3:]), styles['heading']))
    elif line.startswith('|'):
        rows = []
        while i < len(lines) and lines[i].strip().startswith('|'):
            raw = [c.strip() for c in lines[i].strip().strip('|').split('|')]
            if not all(re.fullmatch(r':?-+:?', c.replace(' ', '')) for c in raw):
                rows.append(raw)
            i += 1
        data = [[Paragraph(inline(c), styles['header'] if ix == 0 else styles['cell']) for c in row] for ix, row in enumerate(rows)]
        t = Table(data, colWidths=[12*mm, 51*mm, 55*mm, 56*mm], repeatRows=1, hAlign='LEFT')
        t.setStyle(TableStyle([
            ('BACKGROUND', (0, 0), (-1, 0), blue), ('VALIGN', (0, 0), (-1, -1), 'TOP'),
            ('ROWBACKGROUNDS', (0, 1), (-1, -1), [colors.white, colors.HexColor('#F2F6F8')]),
            ('LINEBELOW', (0, 0), (-1, 0), .5, teal), ('LINEBELOW', (0, 1), (-1, -1), .25, colors.HexColor('#DCE5EA')),
            ('LEFTPADDING', (0, 0), (-1, -1), 7), ('RIGHTPADDING', (0, 0), (-1, -1), 7),
            ('TOPPADDING', (0, 0), (-1, -1), 3), ('BOTTOMPADDING', (0, 0), (-1, -1), 3),
        ]))
        story.append(t)
        story.append(Spacer(1, 3*mm))
        continue
    elif re.match(r'^\d+\. ', line):
        story.append(Paragraph(inline(line), styles['body']))
    elif line.startswith('**Fecha:**') or line.startswith('**Destinatario:**') or line.startswith('**Propósito:**'):
        story.append(Paragraph(inline(line), styles['meta']))
    else:
        story.append(Paragraph(inline(line), styles['body']))
    i += 1

def footer(canvas, doc):
    w, _ = A4
    canvas.setStrokeColor(colors.HexColor('#DCE5EA'))
    canvas.line(18*mm, 16*mm, w-18*mm, 16*mm)
    canvas.setFont('Arial', 8)
    canvas.setFillColor(colors.HexColor('#667987'))
    canvas.drawString(18*mm, 11*mm, 'CF Media Booking Planner · Solicitud de servicios externos')
    canvas.drawRightString(w-18*mm, 11*mm, f'{doc.page}')

doc = SimpleDocTemplate(str(output), pagesize=A4, leftMargin=18*mm, rightMargin=18*mm,
                        topMargin=17*mm, bottomMargin=21*mm,
                        title='Solicitud de servicios externos - CF Media Booking Planner', author='Equipo Booking Planner')
doc.build(story, onFirstPage=footer, onLaterPages=footer)
pdf = fitz.open(output)
tmp = root / 'tmp' / 'pdfs'
for n, page in enumerate(pdf):
    page.get_pixmap(matrix=fitz.Matrix(1, 1), alpha=False).save(tmp / f'alcance-pagina-{n+1}.png')
print(f'PDF: {output}\nPáginas: {len(pdf)}')
print('Operaciones enumeradas:', len(re.findall(r'(?m)^\|\s*\d+\.', source.read_text(encoding='utf-8'))))
