from pathlib import Path

from openpyxl import Workbook
from openpyxl.styles import Alignment, Font, PatternFill

OUT = Path(__file__).with_name('plantilla-maestro.xlsx')

INK = PatternFill('solid', fgColor='1A1410')
TIP = PatternFill('solid', fgColor='EEF4F0')
HEADER = PatternFill('solid', fgColor='2F3E46')
WHITE = PatternFill('solid', fgColor='FFFFFF')

wb = Workbook()
ws = wb.active
ws.title = 'Bodas'
ws.column_dimensions['A'].width = 24
ws.column_dimensions['B'].width = 72
ws.column_dimensions['C'].width = 32

ws.merge_cells('A1:C1')
title = ws['A1']
title.value = 'Índice de bodas (Sheet maestro)'
title.fill = INK
title.font = Font(color='FFFFFF', bold=True, size=14)
title.alignment = Alignment(vertical='center')
ws.row_dimensions[1].height = 28

ws.merge_cells('A2:C2')
help_cell = ws['A2']
help_cell.value = (
    'Cada fila = una boda. El slug es la ruta web (tudominio.com/slug). '
    'El enlace es el /exec del Sheet de esa boda. No compartas este archivo con los clientes.'
)
help_cell.fill = TIP
help_cell.font = Font(color='5A5248', size=10)
help_cell.alignment = Alignment(wrap_text=True, vertical='center')
ws.row_dimensions[2].height = 40

for col, text in enumerate(['Slug (ruta web)', 'Enlace del Sheet (/exec)', 'Notas (opcional)'], 1):
    cell = ws.cell(3, col, text)
    cell.fill = HEADER
    cell.font = Font(color='FFFFFF', bold=True)
    cell.alignment = Alignment(horizontal='center')

ws.append([
    'ana-luis',
    'https://script.google.com/macros/s/AKfycbzhBQA-vnhu3Oc940IOvNGBkhJrOJ7SXF_DfegHuDzY_7dw0ykDZEVwSqPla7TxZ3LU/exec',
    'Boda demo (Ruth & Luis / Ana & Luis)',
])
for col in range(1, 4):
    ws.cell(4, col).fill = WHITE

ws.freeze_panes = 'A4'
wb.save(OUT)
print(f'saved {OUT}')
