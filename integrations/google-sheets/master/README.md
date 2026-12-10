# Sheet maestro (índice de bodas)

Solo para ti. Relaciona la ruta web con el Sheet de cada cliente.

| Slug (ruta web) | Enlace del Sheet (`/exec`) | Notas |
|---|---|---|
| `ana-luis` | `https://script.google.com/.../exec` | Demo |
| `ana-luis-2027` | `https://script.google.com/.../exec` | Otra Ana & Luis |

El invitado abre: `https://tudominio.com/ana-luis`

## Crear el maestro

**Opción rápida:** sube `plantilla-maestro.xlsx` a Drive → Abrir con Google Sheets.

O bien:
1. Crea un Google Sheet vacío (nómbralo p. ej. `INVITACIONES — Maestro`).
2. **Extensiones → Apps Script** → pega `Code.gs` → guarda.
3. Ejecuta **`setupMaster`** (autoriza) si partiste de Sheet vacío.
4. Si usaste la plantilla Excel: igual pega `Code.gs` y despliega (no hace falta `setupMaster` si ya tienes la pestaña Bodas).
5. **Implementar → Nueva implementación → Aplicación web**
   - Ejecutar como: **Yo**
   - Quién tiene acceso: **Cualquier persona**
6. Copia la URL `/exec` y pásamela (la pondré en `src/content/master.endpoint.ts`).

## Alta de un cliente nuevo (sin tocar código)

1. Sheet nuevo de la boda + su `Code.gs` de cliente + `setupSheets` + deploy `/exec`.
2. En el Sheet maestro, añade una fila:
   - Slug: `pedro-maria`
   - Enlace: el `/exec` de esa boda
3. Comparte con ellos: `https://tudominio.com/pedro-maria`

## Prueba

```
TU_MAESTRO/exec?action=ping
TU_MAESTRO/exec?slug=ana-luis
```
