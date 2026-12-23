#!/usr/bin/env python3
"""Make the English Excel, Word and fill-in PDF versions of the template.

Usage (from the repo root): pip install openpyxl python-docx reportlab (and LibreOffice), then python3 _i18n/formats.py
Writes template/eisenhower-matrix-template.xlsx, .docx and template/eisenhower-matrix-fillable.pdf
"""
import functools, os, subprocess, tempfile

from docx import Document
from docx.enum.section import WD_ORIENT
from docx.enum.table import WD_ROW_HEIGHT_RULE
from docx.oxml import OxmlElement
from docx.oxml.ns import qn
from docx.shared import Mm, Pt, RGBColor
from openpyxl import Workbook
from openpyxl.formatting.rule import FormulaRule
from openpyxl.styles import Alignment, Border, Font as XlFont, PatternFill, Side
from openpyxl.worksheet.datavalidation import DataValidation
from reportlab.lib.colors import HexColor, white
from reportlab.lib.pagesizes import A4, landscape
from reportlab.pdfgen import canvas

Font = functools.partial(XlFont, name='Calibri')
OUT = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'template')
URL = 'willtoforge.com/eisenhower-matrix/template/'
FREE = 'Free template from ' + URL
# name, note, background, ink
BOXES = [('Do', 'Urgent and important. Act on these now.', 'FEE2E2', 'B91C1C'),
         ('Schedule', 'Important, not urgent. Give each one a date.', 'DBEAFE', '1D4ED8'),
         ('Delegate', 'Urgent, not important. Hand off, or do quickly.', 'FEF3C7', '92400E'),
         ('Backlog', 'Neither. Revisit later, or let it go.', 'E5E7EB', '374151')]
ROWS, SHOWN = 200, 15
EXAMPLES = [('Pay the electricity bill', 'Yes', 'Yes'), ('Book the dentist check-up', 'Yes', 'No'),
            ('Find a meeting room for Thursday', 'No', 'Yes'), ('Tidy the shared drive', 'No', 'No')]


def excel():
    book = Workbook()
    tasks, matrix = book.active, book.create_sheet('Matrix')
    tasks.title = 'Tasks'
    fill = lambda c: PatternFill('solid', start_color=c, end_color=c)
    line = Side(style='thin', color='CBD5E1')
    tasks['A1'], tasks['A1'].font = 'Eisenhower Matrix: your tasks', Font(size=16, bold=True)
    tasks['A2'] = 'Write a task, answer Yes or No twice, and it appears in its box on the Matrix sheet. Mark it done and it leaves the matrix.'
    tasks['A3'], tasks['A3'].font = 'The four tasks below are examples. Type over them.', Font(italic=True, color='475569')
    for col, (name, width) in enumerate((('Task', 48), ('Important?', 13), ('Urgent?', 13), ('Due date', 14), ('Done?', 11), ('Box', 13), ('Place', 13)), 1):
        c = tasks.cell(5, col, name)
        c.font, c.fill, c.alignment = Font(bold=True, color='FFFFFF'), fill('1E293B'), Alignment(horizontal='left' if col == 1 else 'center')
        tasks.column_dimensions[c.column_letter].width = width
    first, last = 6, 5 + ROWS
    for r in range(first, last + 1):
        if r - first < len(EXAMPLES):
            tasks.cell(r, 1).value, tasks.cell(r, 2).value, tasks.cell(r, 3).value = EXAMPLES[r - first]
        tasks.cell(r, 6).value = (f'=IF(OR(A{r}="",B{r}="",C{r}=""),"",IF(B{r}="Yes",IF(C{r}="Yes","Do","Schedule"),IF(C{r}="Yes","Delegate","Backlog")))')
        # Do-1, Do-2 ...: where an unfinished task goes on the Matrix sheet (works in Excel, Google Sheets and LibreOffice)
        tasks.cell(r, 7).value = f'=IF(OR(F{r}="",E{r}="Yes"),"",F{r}&"-"&COUNTIFS(F${first}:F{r},F{r},E${first}:E{r},"<>Yes"))'
        for col in range(1, 7):
            tasks.cell(r, col).border = Border(bottom=line)
            if col > 1:
                tasks.cell(r, col).alignment = Alignment(horizontal='center')
        tasks.cell(r, 4).number_format = 'd mmm yyyy'
    tasks.column_dimensions['G'].hidden = True
    yes_no = DataValidation(type='list', formula1='"Yes,No"', allow_blank=True, showErrorMessage=True, errorTitle='Yes or No', error='Please choose Yes or No.')
    tasks.add_data_validation(yes_no)
    for col in 'BCE':
        yes_no.add(f'{col}{first}:{col}{last}')
    for name, _, back, ink in BOXES:
        tasks.conditional_formatting.add(f'F{first}:F{last}', FormulaRule(formula=[f'$F{first}="{name}"'], fill=fill(back), font=XlFont(color=ink, bold=True)))
    tasks.conditional_formatting.add(f'A{first}:A{last}', FormulaRule(formula=[f'$E{first}="Yes"'], font=XlFont(color='94A3B8', strike=True)))
    tasks.freeze_panes = 'A6'

    matrix['B1'], matrix['B1'].font = 'Eisenhower Matrix', Font(size=16, bold=True)
    matrix['B2'], matrix['B2'].font = 'This sheet fills itself in from the Tasks sheet. Change tasks there, not here.', Font(italic=True, color='475569')
    matrix.column_dimensions['A'].width, matrix.column_dimensions['D'].width = 2, 2
    for col in 'CF':
        matrix.column_dimensions[col].width = 13
    for col in 'BE':
        matrix.column_dimensions[col].width = 46
    for i, (name, note, back, ink) in enumerate(BOXES):
        top, col = 4 + (i // 2) * (SHOWN + 4), 2 + (i % 2) * 3
        for r in range(top, top + SHOWN + 3):
            for c in (col, col + 1):
                matrix.cell(r, c).fill = fill(back)
        matrix.cell(top, col, name).font = Font(size=14, bold=True, color=ink)
        matrix.cell(top + 1, col, note).font = Font(size=10, color=ink)
        for n in range(1, SHOWN + 1):
            r = top + 1 + n
            place = f'MATCH("{name}-{n}",Tasks!$G${first}:$G${last},0)'
            matrix.cell(r, col).value = f'=IFERROR(INDEX(Tasks!$A${first}:$A${last},{place}),"")'
            matrix.cell(r, col).alignment = Alignment(wrap_text=True, vertical='top')
            due = f'INDEX(Tasks!$D${first}:$D${last},{place})'
            matrix.cell(r, col + 1).value = f'=IFERROR(IF({due}="","",{due}),"")'
            matrix.cell(r, col + 1).number_format = 'd mmm'
            matrix.cell(r, col + 1).alignment = Alignment(horizontal='right', vertical='top')
        more = f'COUNTIF(Tasks!$G${first}:$G${last},"{name}-*")'
        matrix.cell(top + SHOWN + 2, col).value = f'=IF({more}>{SHOWN},"and "&({more}-{SHOWN})&" more on the Tasks sheet","")'
        matrix.cell(top + SHOWN + 2, col).font = Font(italic=True, color=ink)
    end = 4 + 2 * (SHOWN + 4)
    matrix.cell(end, 2, FREE).font = Font(size=9, color='475569')
    matrix.sheet_view.showGridLines = False
    for sheet in (tasks, matrix):
        sheet.page_setup.orientation, sheet.page_setup.fitToWidth, sheet.page_setup.fitToHeight = 'landscape', 1, 1 if sheet is matrix else 0
        sheet.sheet_properties.pageSetUpPr.fitToPage = True
    tasks.print_title_rows = '5:5'
    tasks.print_area = 'A1:F45'
    book.properties.title, book.properties.creator = 'Eisenhower Matrix template', 'Eisenhower Matrix: To-Do List'
    # Pass it through LibreOffice so the file holds the worked-out values: Excel shows those until people allow editing
    raw = os.path.join(tempfile.mkdtemp(), 'eisenhower-matrix-template.xlsx')
    book.save(raw)
    subprocess.run(['soffice', '--headless', '--convert-to', 'xlsx', '--outdir', OUT, raw], check=True, stdout=subprocess.DEVNULL)


def word():
    doc = Document()
    page = doc.sections[0]
    page.orientation, page.page_width, page.page_height = WD_ORIENT.LANDSCAPE, Mm(297), Mm(210)
    page.left_margin = page.right_margin = Mm(14)
    page.top_margin = page.bottom_margin = Mm(11)
    page.footer_distance = Mm(6)
    doc.styles['Normal'].font.name, doc.styles['Normal'].font.size = 'Calibri', Pt(12)
    title = doc.add_heading('Eisenhower Matrix', 0)
    title.paragraph_format.space_after = Pt(4)
    for run in title.runs:
        run.font.size, run.font.name, run.font.color.rgb = Pt(22), 'Calibri', RGBColor(17, 17, 17)
    doc.add_paragraph('Date: ').paragraph_format.space_after = Pt(6)
    table = doc.add_table(2, 2)
    table.style = 'Table Grid'
    for i, (name, note, back, ink) in enumerate(BOXES):
        row, cell = table.rows[i // 2], table.cell(i // 2, i % 2)
        row.height, row.height_rule = Mm(70), WD_ROW_HEIGHT_RULE.AT_LEAST
        shade = OxmlElement('w:shd')
        for k, v in (('val', 'clear'), ('color', 'auto'), ('fill', back)):
            shade.set(qn('w:' + k), v)
        cell._tc.get_or_add_tcPr().append(shade)
        head = cell.paragraphs[0]
        head.paragraph_format.space_before, head.paragraph_format.space_after = Pt(4), Pt(0)
        run = head.add_run(name)
        run.bold, run.font.size, run.font.color.rgb = True, Pt(16), RGBColor.from_string(ink)
        sub = cell.add_paragraph()
        sub.paragraph_format.space_after = Pt(4)
        run = sub.add_run(note)
        run.font.size, run.font.color.rgb = Pt(10), RGBColor.from_string(ink)
        for _ in range(3):
            cell.add_paragraph(style='List Bullet').paragraph_format.space_after = Pt(2)
    foot = page.footer.paragraphs[0].add_run(FREE)
    foot.font.size, foot.font.color.rgb = Pt(8), RGBColor(71, 85, 105)
    doc.core_properties.title, doc.core_properties.author = 'Eisenhower Matrix template', 'Eisenhower Matrix: To-Do List'
    doc.save(os.path.join(OUT, 'eisenhower-matrix-template.docx'))


def pdf():
    width, height = landscape(A4)
    c = canvas.Canvas(os.path.join(OUT, 'eisenhower-matrix-fillable.pdf'), pagesize=(width, height), invariant=1)
    c.setTitle('Eisenhower Matrix template (fill in on screen)')
    c.setAuthor('Eisenhower Matrix: To-Do List')
    ink, left, gap, top, bottom = HexColor('#111111'), 34, 10, height - 62, 34
    c.setFillColor(ink)
    c.setFont('Helvetica-Bold', 20)
    c.drawString(left, height - 44, 'Eisenhower Matrix')
    c.setFont('Helvetica', 10)
    c.drawRightString(width - left - 128, height - 43, 'Date:')
    field = dict(borderWidth=0, borderColor=None, fillColor=white, textColor=ink, forceBorder=False, fontName='Helvetica')
    c.acroForm.textfield(name='date', tooltip='Date', x=width - left - 122, y=height - 49, width=122, height=18, fontSize=10, **field)
    w, h = (width - 2 * left - gap) / 2, (top - bottom - gap) / 2
    for i, (name, note, back, color) in enumerate(BOXES):
        x, y = left + (i % 2) * (w + gap), bottom + (1 - i // 2) * (h + gap)
        c.setFillColor(HexColor('#' + back))
        c.roundRect(x, y, w, h, 9, stroke=0, fill=1)
        c.setFillColor(HexColor('#' + color))
        c.setFont('Helvetica-Bold', 15)
        c.drawString(x + 12, y + h - 21, name)
        c.setFont('Helvetica', 9)
        c.drawString(x + 12, y + h - 34, note)
        c.acroForm.textfield(name=name.lower(), tooltip=f'{name}: {note}', x=x + 10, y=y + 10, width=w - 20, height=h - 52,
                             fontSize=12, fieldFlags='multiline', maxlen=4000, **field)
    c.setFillColor(HexColor('#475569'))
    c.setFont('Helvetica', 8)
    c.drawString(left, 18, FREE)
    c.linkURL('https://' + URL, (left, 14, left + 260, 28))
    c.save()


if __name__ == '__main__':
    excel()
    word()
    pdf()
    print('wrote the Excel, Word and fill-in PDF templates')
