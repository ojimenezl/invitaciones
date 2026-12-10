"""Genera plantilla-boda.xlsx con aspecto de formulario amigable."""

from pathlib import Path

from openpyxl import Workbook
from openpyxl.styles import Alignment, Font, PatternFill

OUT = Path(__file__).with_name('plantilla-boda.xlsx')

INK = PatternFill('solid', fgColor='1A1410')
GOLD = PatternFill('solid', fgColor='C8A96A')
CREAM = PatternFill('solid', fgColor='F7F1E8')
TIP = PatternFill('solid', fgColor='EEF4F0')
WHITE = PatternFill('solid', fgColor='FFFFFF')
HEADER = PatternFill('solid', fgColor='2F3E46')

FONT_WHITE_BOLD = Font(color='FFFFFF', bold=True, size=14)
FONT_SECTION = Font(color='1A1410', bold=True, size=11)
FONT_LABEL = Font(color='2F3E46', bold=True, size=10)
FONT_TIP = Font(color='5A5248', size=10)
FONT_HEADER = Font(color='FFFFFF', bold=True)


def title(ws, cols, text):
    ws.merge_cells(start_row=1, start_column=1, end_row=1, end_column=cols)
    cell = ws.cell(1, 1, text)
    cell.fill = INK
    cell.font = FONT_WHITE_BOLD
    cell.alignment = Alignment(vertical='center')
    ws.row_dimensions[1].height = 28


def help_row(ws, cols, text):
    ws.merge_cells(start_row=2, start_column=1, end_row=2, end_column=cols)
    cell = ws.cell(2, 1, text)
    cell.fill = TIP
    cell.font = FONT_TIP
    cell.alignment = Alignment(wrap_text=True, vertical='center')
    ws.row_dimensions[2].height = 32


def section(ws, row, text):
    ws.merge_cells(start_row=row, start_column=1, end_row=row, end_column=2)
    cell = ws.cell(row, 1, text)
    cell.fill = GOLD
    cell.font = FONT_SECTION
    cell.alignment = Alignment(vertical='center')
    ws.row_dimensions[row].height = 22
    return row + 1


def tip(ws, row, text):
    ws.merge_cells(start_row=row, start_column=1, end_row=row, end_column=2)
    cell = ws.cell(row, 1, text)
    cell.fill = TIP
    cell.font = FONT_TIP
    cell.alignment = Alignment(wrap_text=True)
    return row + 1


def field(ws, row, label, value):
    left = ws.cell(row, 1, label)
    left.fill = CREAM
    left.font = FONT_LABEL
    left.alignment = Alignment(wrap_text=True, vertical='center')
    right = ws.cell(row, 2, value)
    right.fill = WHITE
    right.alignment = Alignment(wrap_text=True, vertical='center')
    ws.row_dimensions[row].height = 22
    return row + 1


def style_header_row(ws, row, headers):
    for i, h in enumerate(headers, 1):
        cell = ws.cell(row, i, h)
        cell.fill = HEADER
        cell.font = FONT_HEADER
        cell.alignment = Alignment(horizontal='center')


wb = Workbook()

# --- Textos ---
textos = wb.active
textos.title = 'Textos'
textos.column_dimensions['A'].width = 52
textos.column_dimensions['B'].width = 62

title(textos, 2, 'Textos de tu invitación')
help_row(textos, 2, 'Edita solo la columna de la derecha. La izquierda indica qué es cada campo.')

r = 3
r = section(textos, r, 'La pareja')
r = field(textos, r, 'Nombre de la pareja (1)', 'Ana')
r = field(textos, r, 'Nombre de la pareja (2)', 'Luis')

r = section(textos, r, 'Fecha y hora')
r = field(textos, r, 'Fecha del evento (día/mes/año)', '12/06/2027')
r = field(textos, r, 'Hora de inicio', '17:00')
r = field(textos, r, 'Hora de fin de la fiesta', '02:00')
r = field(textos, r, 'Zona horaria', 'Europe/Madrid')

r = section(textos, r, 'Ceremonia')
r = field(textos, r, 'Nombre del lugar de la ceremonia', 'Parroquia de San José')
r = field(textos, r, 'Dirección de la ceremonia', 'Calle Mayor 12, Madrid')
r = field(textos, r, 'Hora de la ceremonia', '17:00')
r = field(textos, r, 'Búsqueda en Google Maps (ceremonia)', 'Parroquia de San José, Calle Mayor 12, Madrid')
r = field(textos, r, 'Nota de la ceremonia', 'Te pedimos llegar 20 minutos antes.')

r = section(textos, r, 'Celebración')
r = field(textos, r, 'Nombre del lugar de la celebración', 'Finca Los Olivos')
r = field(textos, r, 'Dirección de la celebración', 'Camino del Olivar s/n, Madrid')
r = field(textos, r, 'Hora de la celebración', '19:30')
r = field(textos, r, 'Búsqueda en Google Maps (celebración)', 'Finca Los Olivos, Madrid')
r = field(textos, r, 'Nota de la celebración', '')

r = section(textos, r, 'Código de vestimenta')
r = field(textos, r, 'Título del código de vestimenta', 'Formal')
r = field(textos, r, 'Descripción del código de vestimenta', 'Traje oscuro para ellos y vestido largo o de cóctel para ellas.')
r = field(textos, r, 'Colores a evitar (separados por comas)', 'Blanco, Marfil')
r = field(textos, r, 'Colores sugeridos (códigos #hex, separados por comas)', '#2f3e46, #84a98c, #cad2c5, #b08968')

r = section(textos, r, 'Menú (nota general)')
r = tip(textos, r, 'Los platos se editan en la pestaña «Menu». Aquí solo la nota de alergias.')
r = field(textos, r, 'Nota de alergias del menú', 'Si tienes alguna alergia o restricción, indícalo al confirmar tu asistencia.')

r = section(textos, r, 'Regalos')
r = field(textos, r, 'Mensaje de regalos', 'Tu presencia es nuestro mejor regalo. Si quieres tener un detalle con nosotros:')
r = field(textos, r, 'Nombre del banco', 'Banco Ejemplo')
r = field(textos, r, 'Titular de la cuenta', 'Ana García y Luis Pérez')
r = field(textos, r, 'Número de cuenta / IBAN', 'ES00 0000 0000 0000 0000 0000')
r = field(textos, r, 'Alias o concepto (opcional)', '')

r = section(textos, r, 'Confirmación de asistencia')
r = field(textos, r, 'Fecha límite para confirmar (día/mes/año)', '15/05/2027')
r = field(textos, r, 'Máximo de acompañantes', '10')
r = field(textos, r, 'Pregunta de confirmación', '¿Bailas con nosotros?')
r = field(textos, r, 'Texto del botón Sí', '¡Sí, allí estaré!')
r = field(textos, r, 'Texto del botón No', 'No podré ir')
r = field(textos, r, 'Texto de ayuda bajo la pregunta (opcional)', '')

# --- Menu ---
menu = wb.create_sheet('Menu')
menu.column_dimensions['A'].width = 10
menu.column_dimensions['B'].width = 22
menu.column_dimensions['C'].width = 60
title(menu, 3, 'Menú del banquete')
help_row(menu, 3, 'Una fila por plato. Puedes añadir o borrar filas. El número de orden decide cómo se muestran.')
style_header_row(menu, 3, ['Orden', 'Nombre del plato', 'Descripción'])
for i, row in enumerate(
    [
        [1, 'Entrante', 'Crema de calabaza con aceite de trufa'],
        [2, 'Principal', 'Solomillo con reducción de vino tinto y patatas confitadas'],
        [3, 'Postre', 'Tarta nupcial de frutos rojos'],
    ],
    start=4,
):
    for col, value in enumerate(row, 1):
        menu.cell(i, col, value)
menu.freeze_panes = 'A4'

# --- Horario ---
horario = wb.create_sheet('Horario')
horario.column_dimensions['A'].width = 10
horario.column_dimensions['B'].width = 12
horario.column_dimensions['C'].width = 28
horario.column_dimensions['D'].width = 40
title(horario, 4, 'Horario de la fiesta')
help_row(horario, 4, 'Una fila por momento. Ejemplo: 17:00 · Ceremonia. El detalle es opcional.')
style_header_row(horario, 3, ['Orden', 'Hora', 'Momento', 'Detalle (opcional)'])
for i, row in enumerate(
    [
        [1, '17:00', 'Ceremonia', ''],
        [2, '18:30', 'Cóctel de bienvenida', ''],
        [3, '20:30', 'Banquete', ''],
        [4, '23:00', 'Primer baile y fiesta', ''],
        [5, '02:00', 'Fin de la fiesta', ''],
    ],
    start=4,
):
    for col, value in enumerate(row, 1):
        horario.cell(i, col, value)
horario.freeze_panes = 'A4'

# --- Invitados ---
inv = wb.create_sheet('Invitados')
for col, width in enumerate([16, 18, 10, 14, 24, 14, 16, 16, 28, 16], 1):
    inv.column_dimensions[chr(64 + col)].width = width
title(inv, 10, 'Invitados — respuestas del formulario')
help_row(inv, 10, 'No hace falta editar esta pestaña a mano. Cada confirmación de la web añade una fila nueva.')
style_header_row(
    inv,
    3,
    [
        'Fecha',
        'Nombre',
        'Asiste',
        'Acompañantes',
        'Nombres acompañantes',
        'Teléfono',
        'Alergias',
        'Canción',
        'Mensaje',
        'Invitación',
    ],
)
inv.freeze_panes = 'A4'

wb.save(OUT)
print(f'saved {OUT}')
