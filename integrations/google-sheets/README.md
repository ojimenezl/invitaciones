# Google Sheets — panel del cliente

La invitación usa un **enlace genérico**. El cliente edita textos en hojas con aspecto de formulario (sin IDs ni fechas técnicas).

## Pestañas

| Pestaña | Qué edita el cliente |
|---|---|
| **Textos** | Pareja, fecha (`12/06/2027`), ceremonia, celebración, vestimenta, regalos, RSVP |
| **Menu** | Platos del banquete |
| **Horario** | Momentos de la fiesta |
| **Medios** | Carpeta Drive de canciones/fotos (tú pegas el enlace; sync rellena URLs) |
| **Invitados** | Respuestas del formulario (la web escribe sola) |

Canciones y fotos del carrusel: ver **`MEDIOS.md`**.

En **Textos** solo tocan la columna de la derecha. Las etiquetas de la izquierda están avisadas como “no editar”.

El `id` interno se genera solo a partir de los nombres de la pareja. El cliente no lo ve.

## Archivos

- `Code.gs` — script para Apps Script  
- `plantilla-boda.xlsx` — plantilla lista para subir a Google Drive  

## Pasos

1. Sube `plantilla-boda.xlsx` a Drive y ábrelo con **Google Sheets**  
   *(o crea un Sheet vacío y ejecuta `setupSheets` tras pegar el script)*.
2. **Extensiones → Apps Script** → pega `Code.gs` → guarda.
3. Si partiste de Sheet vacío: ejecuta **`setupSheets`** (autoriza).
4. **Implementar → Nueva implementación → Aplicación web**
   - Ejecutar como: **Yo**
   - Quién tiene acceso: **Cualquier persona**
5. Copia la URL `/exec` y envíamela.

## Prueba rápida

```
TU_URL/exec?action=ping
TU_URL/exec
```

## Fechas que entiende el cliente

- Evento: `12/06/2027`
- Horas: `17:00`
- Límite RSVP: `15/05/2027`

La web formatea luego “Sábado, 12 de junio de 2027” automáticamente.
