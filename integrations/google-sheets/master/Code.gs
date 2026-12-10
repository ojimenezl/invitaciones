/**
 * Sheet maestro (solo tuyo) — índice de bodas
 *
 * Pestaña "Bodas":
 *   slug | enlace_del_sheet | notas
 *
 * La web llama:  TU_URL/exec?slug=ana-luis
 * y responde:    { ok: true, slug: "ana-luis", endpoint: "https://script.../exec" }
 *
 * Pasos:
 *   1. Sheet vacío → Extensiones → Apps Script → pegar este archivo
 *   2. Ejecutar setupMaster()
 *   3. Implementar → Aplicación web → Yo / Cualquier persona
 *   4. Copiar /exec y ponerlo en src/content/master.endpoint.ts
 */

var SHEET_NAME = 'Bodas';

function setupMaster() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sheet = ss.getSheetByName(SHEET_NAME) || ss.insertSheet(SHEET_NAME);
  sheet.clear();

  sheet.setColumnWidth(1, 220);
  sheet.setColumnWidth(2, 560);
  sheet.setColumnWidth(3, 280);

  sheet.getRange(1, 1, 1, 3).merge()
    .setValue('Índice de bodas (Sheet maestro)')
    .setBackground('#1A1410')
    .setFontColor('#FFFFFF')
    .setFontWeight('bold')
    .setFontSize(14)
    .setVerticalAlignment('middle');
  sheet.setRowHeight(1, 38);

  sheet.getRange(2, 1, 1, 3).merge()
    .setValue('Cada fila = una boda. El slug es la ruta web (tudominio.com/slug). El enlace es el /exec del Sheet de esa boda. No compartas este archivo con los clientes.')
    .setBackground('#EEF4F0')
    .setFontColor('#5A5248')
    .setFontSize(10)
    .setWrap(true);
  sheet.setRowHeight(2, 48);

  sheet.getRange(3, 1, 1, 3).setValues([['Slug (ruta web)', 'Enlace del Sheet (/exec)', 'Notas (opcional)']]);
  sheet.getRange(3, 1, 1, 3)
    .setBackground('#2F3E46')
    .setFontColor('#FFFFFF')
    .setFontWeight('bold')
    .setHorizontalAlignment('center');
  sheet.setFrozenRows(3);

  // Boda de ejemplo ya desplegada
  sheet.getRange(4, 1, 1, 3).setValues([[
    'ana-luis',
    'https://script.google.com/macros/s/AKfycbzhBQA-vnhu3Oc940IOvNGBkhJrOJ7SXF_DfegHuDzY_7dw0ykDZEVwSqPla7TxZ3LU/exec',
    'Boda demo Ana & Luis',
  ]]);

  // Quita hoja vacía por defecto si existe
  ss.getSheets().forEach(function (s) {
    if (s.getName() !== SHEET_NAME && s.getLastRow() <= 1) {
      try { ss.deleteSheet(s); } catch (err) {}
    }
  });
}

function doGet(e) {
  try {
    var action = (e && e.parameter && e.parameter.action) || '';
    if (action === 'ping') {
      return json_({ ok: true, service: 'master-registry' });
    }

    var slug = normalizeSlug_((e && e.parameter && e.parameter.slug) || '');
    if (!slug) {
      return json_({ ok: false, error: 'Falta el slug. Ejemplo: ?slug=ana-luis' });
    }

    var endpoint = findEndpoint_(slug);
    if (!endpoint) {
      return json_({ ok: false, error: 'No hay ninguna boda con el slug "' + slug + '"' });
    }

    return json_({ ok: true, slug: slug, endpoint: endpoint });
  } catch (err) {
    return json_({ ok: false, error: String(err) });
  }
}

function findEndpoint_(slug) {
  var sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SHEET_NAME);
  if (!sheet) throw new Error('No existe la pestaña Bodas. Ejecuta setupMaster().');

  var values = sheet.getDataRange().getDisplayValues();
  // Fila 1 título, 2 ayuda, 3 cabecera → datos desde fila 4 (índice 3)
  for (var i = 3; i < values.length; i++) {
    var rowSlug = normalizeSlug_(values[i][0]);
    var endpoint = String(values[i][1] || '').trim();
    if (!rowSlug || !endpoint) continue;
    if (rowSlug === slug) return endpoint;
  }
  return null;
}

function normalizeSlug_(value) {
  return String(value || '')
    .trim()
    .toLowerCase()
    .replace(/\s+/g, '-')
    .replace(/[^a-z0-9\-]/g, '')
    .replace(/-+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function json_(payload) {
  return ContentService.createTextOutput(JSON.stringify(payload)).setMimeType(ContentService.MimeType.JSON);
}
