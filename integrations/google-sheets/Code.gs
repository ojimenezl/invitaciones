/**
 * Invitación digital — Google Apps Script
 *
 * El cliente edita solo la columna derecha (Valor) en hojas tipo formulario.
 * Sin IDs técnicos ni fechas ISO.
 *
 * Pestañas:
 *   - Textos     → pareja, fechas, ceremonia, celebración, vestimenta, regalos, RSVP
 *   - Menu       → platos
 *   - Horario    → momentos de la fiesta
 *   - Medios     → carpeta Drive + URLs de canciones/fotos (sync)
 *   - Invitados  → respuestas del formulario (la web escribe aquí)
 *
 * 1) Pegar este archivo en Apps Script
 * 2) Ejecutar setupSheets() una vez
 * 3) Crear carpeta Drive (ver MEDIOS.md), pegar su enlace en Medios
 * 4) Menú Invitación → Sincronizar medios desde Drive
 * 5) Implementar → Aplicación web → Yo / Cualquier persona
 * 6) Pasar la URL /exec
 */

var SHEET_TEXTOS = 'Textos';
var SHEET_MENU = 'Menu';
var SHEET_HORARIO = 'Horario';
var SHEET_MEDIOS = 'Medios';
var SHEET_INVITADOS = 'Invitados';

var MAX_LENGTH = 500;
var DEFAULT_MAX_COMPANIONS = 10;
var DEFAULT_TIMEZONE = 'Europe/Madrid';

/** Etiqueta visible en la hoja → ruta interna del JSON. */
var TEXT_FIELDS = [
  { label: 'Nombre de la pareja (1)', path: 'couple.partnerA' },
  { label: 'Nombre de la pareja (2)', path: 'couple.partnerB' },

  { label: 'Fecha del evento (día/mes/año)', path: 'date.day' },
  { label: 'Hora de inicio', path: 'date.startTime' },
  { label: 'Hora de fin de la fiesta', path: 'date.endTime' },
  { label: 'Zona horaria', path: 'date.timezone' },

  { label: 'Nombre del lugar de la ceremonia', path: 'ceremony.name' },
  { label: 'Dirección de la ceremonia', path: 'ceremony.address' },
  { label: 'Hora de la ceremonia', path: 'ceremony.time' },
  { label: 'Búsqueda en Google Maps (ceremonia)', path: 'ceremony.mapsQuery' },
  { label: 'Nota de la ceremonia', path: 'ceremony.notes' },

  { label: 'Nombre del lugar de la celebración', path: 'reception.name' },
  { label: 'Dirección de la celebración', path: 'reception.address' },
  { label: 'Hora de la celebración', path: 'reception.time' },
  { label: 'Búsqueda en Google Maps (celebración)', path: 'reception.mapsQuery' },
  { label: 'Nota de la celebración', path: 'reception.notes' },

  { label: 'Título del código de vestimenta', path: 'dressCode.title' },
  { label: 'Descripción del código de vestimenta', path: 'dressCode.description' },
  { label: 'Colores a evitar (separados por comas)', path: 'dressCode.colorsToAvoid' },
  { label: 'Colores sugeridos (códigos #hex, separados por comas)', path: 'dressCode.suggestedPalette' },

  { label: 'Nota de alergias del menú', path: 'menu.allergyNote' },

  { label: 'Mensaje de regalos', path: 'gifts.message' },
  { label: 'Nombre del banco', path: 'gifts.bank' },
  { label: 'Titular de la cuenta', path: 'gifts.holder' },
  { label: 'Número de cuenta / IBAN', path: 'gifts.number' },
  { label: 'Alias o concepto (opcional)', path: 'gifts.alias' },

  { label: 'Fecha límite para confirmar (día/mes/año)', path: 'rsvp.deadlineDay' },
  { label: 'Máximo de acompañantes', path: 'rsvp.maxCompanions' },
  { label: 'Pregunta de confirmación', path: 'rsvp.question' },
  { label: 'Texto del botón Sí', path: 'rsvp.yesLabel' },
  { label: 'Texto del botón No', path: 'rsvp.noLabel' },
  { label: 'Texto de ayuda bajo la pregunta (opcional)', path: 'rsvp.lead' },
  { label: 'Pregunta libre del formulario', path: 'rsvp.extraQuestion' },
];

function onOpen() {
  SpreadsheetApp.getUi()
    .createMenu('Invitación')
    .addItem('Sincronizar medios desde Drive', 'syncMediaFromDrive')
    .addItem('Preparar / reparar hojas', 'setupSheets')
    .addToUi();
}

function setupSheets() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  setupTextosSheet_(ss);
  setupMenuSheet_(ss);
  setupHorarioSheet_(ss);
  setupMediosSheet_(ss);
  setupInvitadosSheet_(ss);
  removeEmptyDefaultSheet_(ss);
}

function doGet(e) {
  try {
    var action = (e && e.parameter && e.parameter.action) || 'contenido';
    if (action === 'ping') return json_({ ok: true, service: 'invitation' });
    // Drive bloquea <audio>/<img> cross-site; la web pide el archivo por aquí.
    if (action === 'file') return serveDriveFile_(e && e.parameter && e.parameter.id);
    return json_({ ok: true, content: readContent_() });
  } catch (err) {
    return json_({ ok: false, error: String(err) });
  }
}

function doPost(e) {
  var lock = LockService.getScriptLock();
  try {
    lock.waitLock(10000);
    var data = JSON.parse(e.postData.contents);
    if (data.website) return json_({ ok: true });

    var name = clean_(data.nombre);
    var attends = data.asiste === 'Sí' ? 'Sí' : data.asiste === 'No' ? 'No' : '';
    if (!name || !attends) {
      return json_({ ok: false, error: 'Faltan el nombre o la respuesta de asistencia.' });
    }

    var maxCompanions = readMaxCompanions_();
    var companions =
      attends === 'Sí'
        ? Math.max(0, Math.min(maxCompanions, parseInt(data.acompanantes, 10) || 0))
        : 0;

    var sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SHEET_INVITADOS);
    if (!sheet) {
      return json_({ ok: false, error: 'No existe la pestaña Invitados. Ejecuta setupSheets().' });
    }

    sheet.appendRow([
      new Date(),
      name,
      attends,
      companions,
      attends === 'Sí' ? clean_(data.nombresAcompanantes) : '',
      clean_(data.telefono),
      attends === 'Sí' ? clean_(data.alergias) : '',
      attends === 'Sí' ? clean_(data.cancion) : '',
      clean_(data.mensaje),
      clean_(data.invitacion) || buildInvitationId_(readTextValues_()),
    ]);

    return json_({ ok: true });
  } catch (err) {
    return json_({ ok: false, error: String(err) });
  } finally {
    lock.releaseLock();
  }
}

// ---------------------------------------------------------------------------
// Setup
// ---------------------------------------------------------------------------

function setupTextosSheet_(ss) {
  var sheet = ss.getSheetByName(SHEET_TEXTOS) || ss.insertSheet(SHEET_TEXTOS);
  sheet.clear();
  sheet.setColumnWidth(1, 430);
  sheet.setColumnWidth(2, 540);

  var row = 1;
  sheet.getRange(row, 1, 1, 2).merge()
    .setValue('Textos de tu invitación')
    .setBackground('#1A1410')
    .setFontColor('#FFFFFF')
    .setFontWeight('bold')
    .setFontSize(14)
    .setVerticalAlignment('middle');
  sheet.setRowHeight(row, 38);
  row++;

  sheet.getRange(row, 1, 1, 2).merge()
    .setValue('Edita solo la columna de la derecha. La izquierda indica qué es cada campo.')
    .setBackground('#EEF4F0')
    .setFontColor('#5A5248')
    .setFontSize(10)
    .setWrap(true);
  sheet.setRowHeight(row, 36);
  row++;

  row = section_(sheet, row, 'La pareja');
  row = field_(sheet, row, 'Nombre de la pareja (1)', 'Ana');
  row = field_(sheet, row, 'Nombre de la pareja (2)', 'Luis');

  row = section_(sheet, row, 'Fecha y hora');
  row = field_(sheet, row, 'Fecha del evento (día/mes/año)', '12/06/2027');
  row = field_(sheet, row, 'Hora de inicio', '17:00');
  row = field_(sheet, row, 'Hora de fin de la fiesta', '02:00');
  row = field_(sheet, row, 'Zona horaria', 'Europe/Madrid');

  row = section_(sheet, row, 'Ceremonia');
  row = field_(sheet, row, 'Nombre del lugar de la ceremonia', 'Parroquia de San José');
  row = field_(sheet, row, 'Dirección de la ceremonia', 'Calle Mayor 12, Madrid');
  row = field_(sheet, row, 'Hora de la ceremonia', '17:00');
  row = field_(sheet, row, 'Búsqueda en Google Maps (ceremonia)', 'Parroquia de San José, Calle Mayor 12, Madrid');
  row = field_(sheet, row, 'Nota de la ceremonia', 'Te pedimos llegar 20 minutos antes.');

  row = section_(sheet, row, 'Celebración');
  row = field_(sheet, row, 'Nombre del lugar de la celebración', 'Finca Los Olivos');
  row = field_(sheet, row, 'Dirección de la celebración', 'Camino del Olivar s/n, Madrid');
  row = field_(sheet, row, 'Hora de la celebración', '19:30');
  row = field_(sheet, row, 'Búsqueda en Google Maps (celebración)', 'Finca Los Olivos, Madrid');
  row = field_(sheet, row, 'Nota de la celebración', '');

  row = section_(sheet, row, 'Código de vestimenta');
  row = field_(sheet, row, 'Título del código de vestimenta', 'Formal');
  row = field_(sheet, row, 'Descripción del código de vestimenta', 'Traje oscuro para ellos y vestido largo o de cóctel para ellas.');
  row = field_(sheet, row, 'Colores a evitar (separados por comas)', 'Blanco, Marfil');
  row = field_(sheet, row, 'Colores sugeridos (códigos #hex, separados por comas)', '#2f3e46, #84a98c, #cad2c5, #b08968');

  row = section_(sheet, row, 'Menú (nota general)');
  row = tip_(sheet, row, 'Los platos se editan en la pestaña «Menu». Aquí solo la nota de alergias.');
  row = field_(sheet, row, 'Nota de alergias del menú', 'Si tienes alguna alergia o restricción, indícalo al confirmar tu asistencia.');

  row = section_(sheet, row, 'Regalos');
  row = field_(sheet, row, 'Mensaje de regalos', 'Tu presencia es nuestro mejor regalo. Si quieres tener un detalle con nosotros:');
  row = field_(sheet, row, 'Nombre del banco', 'Banco Ejemplo');
  row = field_(sheet, row, 'Titular de la cuenta', 'Ana García y Luis Pérez');
  row = field_(sheet, row, 'Número de cuenta / IBAN', 'ES00 0000 0000 0000 0000 0000');
  row = field_(sheet, row, 'Alias o concepto (opcional)', '');

  row = section_(sheet, row, 'Confirmación de asistencia');
  row = field_(sheet, row, 'Fecha límite para confirmar (día/mes/año)', '15/05/2027');
  row = field_(sheet, row, 'Máximo de acompañantes', '10');
  row = field_(sheet, row, 'Pregunta de confirmación', '¿Bailas con nosotros?');
  row = field_(sheet, row, 'Texto del botón Sí', '¡Sí, allí estaré!');
  row = field_(sheet, row, 'Texto del botón No', 'No podré ir');
  row = field_(sheet, row, 'Texto de ayuda bajo la pregunta (opcional)', '');
  row = field_(sheet, row, 'Pregunta libre del formulario', 'La canción que no puede faltar');

  protectLabels_(sheet);
}

function setupMenuSheet_(ss) {
  var sheet = ss.getSheetByName(SHEET_MENU) || ss.insertSheet(SHEET_MENU);
  sheet.clear();
  sheet.setColumnWidth(1, 80);
  sheet.setColumnWidth(2, 200);
  sheet.setColumnWidth(3, 500);

  title_(sheet, 3, 'Menú del banquete');
  help_(sheet, 3, 'Una fila por plato. Puedes añadir o borrar filas. El número de orden decide cómo se muestran.');

  sheet.getRange(3, 1, 1, 3).setValues([['Orden', 'Nombre del plato', 'Descripción']]);
  header_(sheet.getRange(3, 1, 1, 3));

  sheet.getRange(4, 1, 3, 3).setValues([
    [1, 'Entrante', 'Crema de calabaza con aceite de trufa'],
    [2, 'Principal', 'Solomillo con reducción de vino tinto y patatas confitadas'],
    [3, 'Postre', 'Tarta nupcial de frutos rojos'],
  ]);
  sheet.setFrozenRows(3);
}

function setupHorarioSheet_(ss) {
  var sheet = ss.getSheetByName(SHEET_HORARIO) || ss.insertSheet(SHEET_HORARIO);
  sheet.clear();
  sheet.setColumnWidth(1, 80);
  sheet.setColumnWidth(2, 100);
  sheet.setColumnWidth(3, 240);
  sheet.setColumnWidth(4, 360);

  title_(sheet, 4, 'Horario de la fiesta');
  help_(sheet, 4, 'Una fila por momento. Ejemplo: 17:00 · Ceremonia. El detalle es opcional.');

  sheet.getRange(3, 1, 1, 4).setValues([['Orden', 'Hora', 'Momento', 'Detalle (opcional)']]);
  header_(sheet.getRange(3, 1, 1, 4));

  sheet.getRange(4, 1, 5, 4).setValues([
    [1, '17:00', 'Ceremonia', ''],
    [2, '18:30', 'Cóctel de bienvenida', ''],
    [3, '20:30', 'Banquete', ''],
    [4, '23:00', 'Primer baile y fiesta', ''],
    [5, '02:00', 'Fin de la fiesta', ''],
  ]);
  sheet.setFrozenRows(3);
}

function setupMediosSheet_(ss) {
  var sheet = ss.getSheetByName(SHEET_MEDIOS) || ss.insertSheet(SHEET_MEDIOS);
  sheet.clear();
  sheet.setColumnWidth(1, 360);
  sheet.setColumnWidth(2, 620);

  var row = 1;
  sheet.getRange(row, 1, 1, 2).merge()
    .setValue('Medios de la invitación (Drive)')
    .setBackground('#1A1410')
    .setFontColor('#FFFFFF')
    .setFontWeight('bold')
    .setFontSize(14)
    .setVerticalAlignment('middle');
  sheet.setRowHeight(row, 38);
  row++;

  sheet.getRange(row, 1, 1, 2).merge()
    .setValue('El cliente sube archivos a Drive. Tú pegas el enlace de la carpeta y pulsas: Invitación → Sincronizar medios desde Drive.')
    .setBackground('#EEF4F0')
    .setFontColor('#5A5248')
    .setFontSize(10)
    .setWrap(true);
  sheet.setRowHeight(row, 42);
  row++;

  row = section_(sheet, row, 'Carpeta del cliente');
  row = tip_(sheet, row, 'Estructura: musica/casa.mp3 · banquete.mp3 · pista.mp3  y  fotos-brindis/01.jpg · 02.jpg · 03.jpg');
  row = field_(sheet, row, 'Enlace o ID de la carpeta Drive', '');

  row = section_(sheet, row, 'URLs listas para la web (las rellena el sync)');
  row = tip_(sheet, row, 'No hace falta editar estas filas a mano. Se actualizan al sincronizar.');
  row = field_(sheet, row, 'URL música casa', '');
  row = field_(sheet, row, 'URL música banquete', '');
  row = field_(sheet, row, 'URL música pista', '');
  row = field_(sheet, row, 'URL foto brindis 1', '');
  row = field_(sheet, row, 'URL foto brindis 2', '');
  row = field_(sheet, row, 'URL foto brindis 3', '');
  row = field_(sheet, row, 'Última sincronización', '');

  protectLabels_(sheet);
}

/**
 * Lee la carpeta Drive del cliente, publica los archivos con enlace
 * y escribe las URLs en la pestaña Medios.
 */
function syncMediaFromDrive() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sheet = ss.getSheetByName(SHEET_MEDIOS);
  if (!sheet) {
    setupMediosSheet_(ss);
    sheet = ss.getSheetByName(SHEET_MEDIOS);
  }

  var folderRef = readMediosValue_(sheet, 'Enlace o ID de la carpeta Drive');
  if (!folderRef) {
    SpreadsheetApp.getUi().alert('Pega primero el enlace (o ID) de la carpeta Drive en la pestaña Medios.');
    return;
  }

  var folderId = extractDriveId_(folderRef);
  var folder = DriveApp.getFolderById(folderId);

  var musicFolder = findChildFolder_(folder, ['musica', 'música', 'music']) || folder;
  var photosFolder = findChildFolder_(folder, ['fotos-brindis', 'fotos', 'brindis', 'photos']) || folder;

  var casa = findFileByStem_(musicFolder, ['casa', '01-casa', 'home']);
  var banquete = findFileByStem_(musicFolder, ['banquete', '02-banquete', 'fiesta']);
  var pista = findFileByStem_(musicFolder, ['pista', '03-pista', 'baile', 'disco']);

  var foto1 = findFileByStem_(photosFolder, ['01', '1', 'foto-1', 'foto1']);
  var foto2 = findFileByStem_(photosFolder, ['02', '2', 'foto-2', 'foto2']);
  var foto3 = findFileByStem_(photosFolder, ['03', '3', 'foto-3', 'foto3']);

  writeMediosValue_(sheet, 'URL música casa', casa ? publicDriveUrl_(casa) : '');
  writeMediosValue_(sheet, 'URL música banquete', banquete ? publicDriveUrl_(banquete) : '');
  writeMediosValue_(sheet, 'URL música pista', pista ? publicDriveUrl_(pista) : '');
  writeMediosValue_(sheet, 'URL foto brindis 1', foto1 ? publicDriveUrl_(foto1) : '');
  writeMediosValue_(sheet, 'URL foto brindis 2', foto2 ? publicDriveUrl_(foto2) : '');
  writeMediosValue_(sheet, 'URL foto brindis 3', foto3 ? publicDriveUrl_(foto3) : '');
  writeMediosValue_(sheet, 'Última sincronización', Utilities.formatDate(new Date(), Session.getScriptTimeZone(), 'dd/MM/yyyy HH:mm'));

  var missing = [];
  if (!casa) missing.push('musica/casa.*');
  if (!banquete) missing.push('musica/banquete.*');
  if (!pista) missing.push('musica/pista.*');
  if (!foto1) missing.push('fotos-brindis/01.*');
  if (!foto2) missing.push('fotos-brindis/02.*');
  if (!foto3) missing.push('fotos-brindis/03.*');

  if (missing.length) {
    SpreadsheetApp.getUi().alert(
      'Sync hecho, pero faltan archivos:\n- ' + missing.join('\n- ') +
      '\n\nRevisa nombres y vuelve a sincronizar.'
    );
  } else {
    SpreadsheetApp.getUi().alert('Medios sincronizados. La web ya puede leer canciones y fotos de esta boda.');
  }
}

function setupInvitadosSheet_(ss) {
  var sheet = ss.getSheetByName(SHEET_INVITADOS) || ss.insertSheet(SHEET_INVITADOS);
  sheet.clear();

  title_(sheet, 10, 'Invitados — respuestas del formulario');
  help_(sheet, 10, 'No hace falta editar esta pestaña a mano. Cada confirmación de la web añade una fila nueva.');

  var headers = [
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
  ];
  sheet.getRange(3, 1, 1, headers.length).setValues([headers]);
  header_(sheet.getRange(3, 1, 1, headers.length));
  sheet.setFrozenRows(3);

  for (var c = 1; c <= headers.length; c++) {
    sheet.setColumnWidth(c, c === 5 || c === 9 ? 210 : 130);
  }
}

// ---------------------------------------------------------------------------
// Lectura
// ---------------------------------------------------------------------------

function readContent_() {
  var values = readTextValues_();
  var get = function (path, fallback) {
    return values[path] !== undefined && values[path] !== '' ? values[path] : fallback || '';
  };

  var timezone = get('date.timezone', DEFAULT_TIMEZONE);
  var day = get('date.day', '12/06/2027');
  var startTime = get('date.startTime', '17:00');
  var endTime = get('date.endTime', '02:00');

  var maxCompanions = parseInt(get('rsvp.maxCompanions', String(DEFAULT_MAX_COMPANIONS)), 10);
  if (isNaN(maxCompanions) || maxCompanions < 0) maxCompanions = DEFAULT_MAX_COMPANIONS;
  maxCompanions = Math.min(20, maxCompanions);

  return {
    id: buildInvitationId_(values),
    couple: {
      partnerA: get('couple.partnerA', 'Pareja'),
      partnerB: get('couple.partnerB', ''),
    },
    date: {
      start: toIso_(day, startTime, timezone),
      end: toIso_(day, endTime, timezone, startTime),
      timezone: timezone,
    },
    ceremony: {
      name: get('ceremony.name'),
      address: get('ceremony.address'),
      time: get('ceremony.time', startTime),
      mapsQuery: get('ceremony.mapsQuery'),
      notes: get('ceremony.notes'),
    },
    reception: {
      name: get('reception.name'),
      address: get('reception.address'),
      time: get('reception.time'),
      mapsQuery: get('reception.mapsQuery'),
      notes: get('reception.notes'),
    },
    dressCode: {
      title: get('dressCode.title'),
      description: get('dressCode.description'),
      colorsToAvoid: splitList_(get('dressCode.colorsToAvoid')),
      suggestedPalette: splitList_(get('dressCode.suggestedPalette')),
    },
    menu: {
      courses: readMenu_(),
      allergyNote: get('menu.allergyNote'),
    },
    gifts: {
      message: get('gifts.message'),
      accounts: [
        {
          bank: get('gifts.bank'),
          holder: get('gifts.holder'),
          number: get('gifts.number'),
          alias: get('gifts.alias'),
        },
      ].filter(function (account) {
        return account.bank || account.number;
      }),
    },
    schedule: readHorario_(),
    rsvp: {
      deadline: toIso_(get('rsvp.deadlineDay', '15/05/2027'), '23:59', timezone),
      maxCompanions: maxCompanions,
      question: get('rsvp.question', '¿Bailas con nosotros?'),
      yesLabel: get('rsvp.yesLabel', '¡Sí, allí estaré!'),
      noLabel: get('rsvp.noLabel', 'No podré ir'),
      lead: get('rsvp.lead'),
      extraQuestion: get('rsvp.extraQuestion', 'La canción que no puede faltar'),
    },
    media: readMedia_(),
  };
}

function readTextValues_() {
  var sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SHEET_TEXTOS);
  if (!sheet) throw new Error('No existe la pestaña Textos. Ejecuta setupSheets().');

  var data = sheet.getDataRange().getDisplayValues();
  var byLabel = {};
  var byLabelNorm = {};
  for (var i = 0; i < data.length; i++) {
    var label = String(data[i][0] || '').trim();
    if (!label) continue;
    var value = data[i][1] == null ? '' : String(data[i][1]).trim();
    byLabel[label] = value;
    byLabelNorm[normalizeLabel_(label)] = value;
  }

  var values = {};
  TEXT_FIELDS.forEach(function (field) {
    values[field.path] =
      byLabel[field.label] ||
      byLabelNorm[normalizeLabel_(field.label)] ||
      '';
  });

  // Existing sheets may use a slightly different wording in column A.
  if (!values['rsvp.extraQuestion']) {
    values['rsvp.extraQuestion'] = findValueByHint_(byLabel, [
      'pregunta libre',
      'cancion que no puede',
      'canción que no puede',
      'pregunta extra',
      'pregunta del formulario',
    ]);
  }

  return values;
}

function normalizeLabel_(label) {
  return String(label || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function findValueByHint_(byLabel, hints) {
  var keys = Object.keys(byLabel);
  for (var i = 0; i < keys.length; i++) {
    var norm = normalizeLabel_(keys[i]);
    for (var h = 0; h < hints.length; h++) {
      if (norm.indexOf(normalizeLabel_(hints[h])) !== -1 && byLabel[keys[i]]) {
        return byLabel[keys[i]];
      }
    }
  }
  return '';
}

function readMenu_() {
  var sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SHEET_MENU);
  if (!sheet) return [];
  var values = sheet.getDataRange().getDisplayValues();
  var rows = [];
  for (var i = 3; i < values.length; i++) {
    var nombre = String(values[i][1] || '').trim();
    var descripcion = String(values[i][2] || '').trim();
    if (!nombre && !descripcion) continue;
    rows.push({
      orden: Number(values[i][0]) || i,
      name: nombre,
      description: descripcion,
    });
  }
  rows.sort(function (a, b) {
    return a.orden - b.orden;
  });
  return rows.map(function (row) {
    return { name: row.name, description: row.description };
  });
}

function readHorario_() {
  var sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SHEET_HORARIO);
  if (!sheet) return [];
  var values = sheet.getDataRange().getDisplayValues();
  var rows = [];
  for (var i = 3; i < values.length; i++) {
    var hora = String(values[i][1] || '').trim();
    var titulo = String(values[i][2] || '').trim();
    var descripcion = String(values[i][3] || '').trim();
    if (!hora && !titulo) continue;
    rows.push({
      orden: Number(values[i][0]) || i,
      time: hora,
      title: titulo,
      description: descripcion,
    });
  }
  rows.sort(function (a, b) {
    return a.orden - b.orden;
  });
  return rows.map(function (row) {
    return { time: row.time, title: row.title, description: row.description };
  });
}

function readMaxCompanions_() {
  try {
    var n = parseInt(readTextValues_()['rsvp.maxCompanions'], 10);
    if (isNaN(n) || n < 0) return DEFAULT_MAX_COMPANIONS;
    return Math.min(20, n);
  } catch (err) {
    return DEFAULT_MAX_COMPANIONS;
  }
}

// ---------------------------------------------------------------------------
// Fechas fáciles → ISO (interno; el cliente no lo ve)
// ---------------------------------------------------------------------------

function parseDay_(text) {
  var raw = String(text || '').trim();
  var m = raw.match(/^(\d{1,2})[\/\-.](\d{1,2})[\/\-.](\d{4})$/);
  if (m) return { year: +m[3], month: +m[2], day: +m[1] };
  m = raw.match(/^(\d{4})[\/\-.](\d{1,2})[\/\-.](\d{1,2})$/);
  if (m) return { year: +m[1], month: +m[2], day: +m[3] };
  throw new Error('Fecha no válida: "' + text + '". Usa día/mes/año, por ejemplo 12/06/2027.');
}

function parseTime_(text) {
  var m = String(text || '').trim().match(/^(\d{1,2}):(\d{2})$/);
  if (!m) throw new Error('Hora no válida: "' + text + '". Usa formato 17:00.');
  return { hour: +m[1], minute: +m[2] };
}

function toIso_(dayText, timeText, timezone, startTimeText) {
  var day = parseDay_(dayText);
  var time = parseTime_(timeText);
  var nextDay = false;
  if (startTimeText) {
    var start = parseTime_(startTimeText);
    if (time.hour < start.hour || (time.hour === start.hour && time.minute <= start.minute)) {
      nextDay = true;
    }
  }

  var y = day.year;
  var mo = day.month;
  var d = day.day + (nextDay ? 1 : 0);
  // Normalizar desborde de día (fiesta de madrugada)
  var probe = new Date(Date.UTC(y, mo - 1, d, 12, 0));
  y = probe.getUTCFullYear();
  mo = probe.getUTCMonth() + 1;
  d = probe.getUTCDate();

  var offsetMinutes = offsetForTimezone_(timezone, new Date(Date.UTC(y, mo - 1, d, time.hour, time.minute)));
  var sign = offsetMinutes >= 0 ? '+' : '-';
  var abs = Math.abs(offsetMinutes);
  var oh = pad2_(Math.floor(abs / 60));
  var om = pad2_(abs % 60);

  return (
    y +
    '-' +
    pad2_(mo) +
    '-' +
    pad2_(d) +
    'T' +
    pad2_(time.hour) +
    ':' +
    pad2_(time.minute) +
    ':00' +
    sign +
    oh +
    ':' +
    om
  );
}

function offsetForTimezone_(timezone, date) {
  try {
    var parts = Utilities.formatDate(date, timezone || DEFAULT_TIMEZONE, 'Z'); // +0200
    var sign = parts.charAt(0) === '-' ? -1 : 1;
    var hours = parseInt(parts.substr(1, 2), 10);
    var mins = parseInt(parts.substr(3, 2), 10);
    return sign * (hours * 60 + mins);
  } catch (err) {
    return 120;
  }
}

function buildInvitationId_(values) {
  var a = slug_(values['couple.partnerA'] || 'boda');
  var b = slug_(values['couple.partnerB'] || '');
  return b ? a + '-' + b : a;
}

function slug_(text) {
  return (
    String(text)
      .toLowerCase()
      .replace(/[áàäâ]/g, 'a')
      .replace(/[éèëê]/g, 'e')
      .replace(/[íìïî]/g, 'i')
      .replace(/[óòöô]/g, 'o')
      .replace(/[úùüû]/g, 'u')
      .replace(/ñ/g, 'n')
      .replace(/ç/g, 'c')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '') || 'boda'
  );
}

function pad2_(n) {
  return (n < 10 ? '0' : '') + n;
}

// ---------------------------------------------------------------------------
// Estilo
// ---------------------------------------------------------------------------

function section_(sheet, row, title) {
  sheet.getRange(row, 1, 1, 2).merge()
    .setValue(title)
    .setBackground('#C8A96A')
    .setFontColor('#1A1410')
    .setFontWeight('bold')
    .setFontSize(11)
    .setVerticalAlignment('middle');
  sheet.setRowHeight(row, 28);
  return row + 1;
}

function tip_(sheet, row, text) {
  sheet.getRange(row, 1, 1, 2).merge()
    .setValue(text)
    .setBackground('#EEF4F0')
    .setFontColor('#5A5248')
    .setFontSize(10)
    .setWrap(true);
  sheet.setRowHeight(row, 32);
  return row + 1;
}

function field_(sheet, row, label, value) {
  sheet.getRange(row, 1)
    .setValue(label)
    .setBackground('#F7F1E8')
    .setFontColor('#2F3E46')
    .setFontWeight('bold')
    .setFontSize(10)
    .setWrap(true);
  sheet.getRange(row, 2)
    .setValue(value)
    .setBackground('#FFFFFF')
    .setWrap(true);
  sheet.setRowHeight(row, 28);
  return row + 1;
}

function title_(sheet, cols, text) {
  sheet.getRange(1, 1, 1, cols).merge()
    .setValue(text)
    .setBackground('#1A1410')
    .setFontColor('#FFFFFF')
    .setFontWeight('bold')
    .setFontSize(14)
    .setVerticalAlignment('middle');
  sheet.setRowHeight(1, 38);
}

function help_(sheet, cols, text) {
  sheet.getRange(2, 1, 1, cols).merge()
    .setValue(text)
    .setBackground('#EEF4F0')
    .setFontColor('#5A5248')
    .setFontSize(10)
    .setWrap(true);
  sheet.setRowHeight(2, 36);
}

function header_(range) {
  range.setBackground('#2F3E46').setFontColor('#FFFFFF').setFontWeight('bold').setHorizontalAlignment('center');
}

function protectLabels_(sheet) {
  var protections = sheet.getProtections(SpreadsheetApp.ProtectionType.RANGE);
  protections.forEach(function (p) {
    try {
      p.remove();
    } catch (err) {}
  });
  var last = sheet.getLastRow();
  if (last < 1) return;
  sheet.getRange(1, 1, last, 1).protect().setDescription('Etiquetas — no editar').setWarningOnly(true);
}

function readMedia_() {
  var sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SHEET_MEDIOS);
  if (!sheet) {
    return { music: {}, couplePhotos: [] };
  }

  var music = {
    casa: readMediosValue_(sheet, 'URL música casa'),
    banquete: readMediosValue_(sheet, 'URL música banquete'),
    pista: readMediosValue_(sheet, 'URL música pista'),
  };

  var couplePhotos = [
    readMediosValue_(sheet, 'URL foto brindis 1'),
    readMediosValue_(sheet, 'URL foto brindis 2'),
    readMediosValue_(sheet, 'URL foto brindis 3'),
  ].filter(Boolean);

  return { music: music, couplePhotos: couplePhotos };
}

function readMediosValue_(sheet, label) {
  var data = sheet.getDataRange().getDisplayValues();
  var target = normalizeLabel_(label);
  for (var i = 0; i < data.length; i++) {
    if (normalizeLabel_(data[i][0]) === target) return clean_(data[i][1]);
  }
  return '';
}

function writeMediosValue_(sheet, label, value) {
  var data = sheet.getDataRange().getDisplayValues();
  var target = normalizeLabel_(label);
  for (var i = 0; i < data.length; i++) {
    if (normalizeLabel_(data[i][0]) === target) {
      sheet.getRange(i + 1, 2).setValue(value || '');
      return;
    }
  }
}

function extractDriveId_(value) {
  var text = String(value || '').trim();
  var match = text.match(/\/folders\/([a-zA-Z0-9_-]+)/);
  if (match) return match[1];
  match = text.match(/[?&]id=([a-zA-Z0-9_-]+)/);
  if (match) return match[1];
  if (/^[a-zA-Z0-9_-]{20,}$/.test(text)) return text;
  throw new Error('No pude leer el ID de la carpeta Drive. Pega el enlace completo de la carpeta.');
}

function findChildFolder_(parent, names) {
  var folders = parent.getFolders();
  var wanted = names.map(function (n) { return normalizeLabel_(n); });
  while (folders.hasNext()) {
    var folder = folders.next();
    if (wanted.indexOf(normalizeLabel_(folder.getName())) !== -1) return folder;
  }
  return null;
}

function findFileByStem_(folder, stems) {
  var files = folder.getFiles();
  var wanted = stems.map(function (s) { return String(s).toLowerCase(); });
  while (files.hasNext()) {
    var file = files.next();
    var name = file.getName().toLowerCase();
    var stem = name.replace(/\.[^.]+$/, '');
    for (var i = 0; i < wanted.length; i++) {
      if (stem === wanted[i] || stem.indexOf(wanted[i]) === 0) return file;
    }
  }
  return null;
}

function publicDriveUrl_(file) {
  try {
    file.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
  } catch (err) {
    // Si la política del Drive bloquea "cualquiera", la web no podrá leer el archivo.
  }
  var id = file.getId();
  var mime = String(file.getMimeType() || '');
  // Imágenes: thumbnail público (mejor para <img>).
  if (mime.indexOf('image/') === 0) {
    return 'https://drive.google.com/thumbnail?id=' + id + '&sz=w1600';
  }
  // Audio/otros: URL de descarga (la web la convierte a ?action=file&id=…).
  return 'https://drive.usercontent.google.com/download?id=' + id + '&export=download&confirm=t';
}

/**
 * Sirve un archivo de Medios en base64.
 * Solo IDs que aparecen en la pestaña Medios (no cualquier archivo del Drive del dueño).
 */
function serveDriveFile_(id) {
  id = String(id || '').trim();
  if (!id) return json_({ ok: false, error: 'Falta id de archivo.' });
  if (!isAllowedMediaId_(id)) {
    return json_({ ok: false, error: 'Ese archivo no está en Medios. Sincroniza de nuevo.' });
  }

  var file = DriveApp.getFileById(id);
  var blob = file.getBlob();
  var bytes = blob.getBytes();
  // Canciones muy grandes pueden fallar; conviene < ~8 MB.
  if (bytes.length > 10 * 1024 * 1024) {
    return json_({ ok: false, error: 'El archivo supera 10 MB. Usa una versión más ligera.' });
  }

  return json_({
    ok: true,
    name: file.getName(),
    mimeType: blob.getContentType() || 'application/octet-stream',
    data: Utilities.base64Encode(bytes),
  });
}

function isAllowedMediaId_(id) {
  var media = readMedia_();
  var urls = [
    media.music && media.music.casa,
    media.music && media.music.banquete,
    media.music && media.music.pista,
  ].concat((media.couplePhotos || []).slice());

  for (var i = 0; i < urls.length; i++) {
    if (extractDriveIdFromUrl_(urls[i]) === id) return true;
  }
  return false;
}

function extractDriveIdFromUrl_(url) {
  var text = String(url || '').trim();
  if (!text) return '';
  var match = text.match(/[?&]id=([a-zA-Z0-9_-]+)/);
  if (match) return match[1];
  match = text.match(/\/file\/d\/([a-zA-Z0-9_-]+)/);
  if (match) return match[1];
  match = text.match(/\/d\/([a-zA-Z0-9_-]+)/);
  if (match) return match[1];
  if (/^[a-zA-Z0-9_-]{25,}$/.test(text)) return text;
  return '';
}

function removeEmptyDefaultSheet_(ss) {
  var known = {};
  known[SHEET_TEXTOS] = true;
  known[SHEET_MENU] = true;
  known[SHEET_HORARIO] = true;
  known[SHEET_MEDIOS] = true;
  known[SHEET_INVITADOS] = true;
  ss.getSheets().forEach(function (sheet) {
    if (!known[sheet.getName()] && sheet.getLastRow() <= 1) {
      try {
        ss.deleteSheet(sheet);
      } catch (err) {}
    }
  });
}

function splitList_(text) {
  if (!text) return [];
  return String(text)
    .split(',')
    .map(function (part) {
      return part.trim();
    })
    .filter(Boolean);
}

function clean_(value) {
  if (value === undefined || value === null) return '';
  var text = String(value).trim().slice(0, MAX_LENGTH);
  return /^[=+\-@]/.test(text) ? "'" + text : text;
}

function json_(payload) {
  return ContentService.createTextOutput(JSON.stringify(payload)).setMimeType(ContentService.MimeType.JSON);
}
