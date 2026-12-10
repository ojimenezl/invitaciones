# Medios por boda (Drive → Sheet → web)

Cada cliente sube **sí o sí** a Google Drive. Tú no mezclas canciones en el código: cada Sheet de boda apunta a **su** carpeta.

## Qué haces tú (checklist)

### 1. Crea la carpeta del cliente en Drive

```text
Boda Ruth-Luis/
  musica/
    casa.mp3
    banquete.mp3
    pista.mp3
  fotos-brindis/
    01.jpg
    02.jpg
    03.jpg
```

Nombres importantes (la extensión puede ser `.mp3`, `.wav`, `.m4a`, `.jpg`, `.png`, `.webp`).

### 2. Comparte la carpeta con los novios

- Permiso: **Editor** (para que suban/reemplacen archivos).
- Ellos solo sustituyen esos 6 archivos. Nada más.

### 3. En el Google Sheet de esa boda

1. Abre el Sheet de la boda.
2. **Extensiones → Apps Script** → pega el `Code.gs` actualizado (si aún no lo tienes).
3. Ejecuta una vez **`setupSheets`** (crea la pestaña **Medios**).
4. En **Medios**, pega el **enlace de la carpeta Drive** en  
   `Enlace o ID de la carpeta Drive`.
5. Menú **Invitación → Sincronizar medios desde Drive**.
6. Si Apps Script cambió: **Implementar → Administrar implementaciones → Editar → Nueva versión**.

### 4. Listo

La web lee las URLs del Sheet.  
Si falta algún archivo, el sync te avisa cuáles.

## Qué no haces

- No pegas 6 links a mano en el master.
- No metes las canciones de todos los clientes en el repo.
- El master solo sigue siendo: `slug → /exec de esa boda`.

## Compartir: ¿archivos o carpetas?

- Si al abrir el enlace de **cada canción/foto** se descarga o se ve → **no hace falta** compartir la carpeta como “cualquiera”.
- La carpeta solo se comparte con los novios como **Editor** (paso 2).
- Drive **sí deja descargar** el mp3 en una pestaña, pero **bloquea** usarlo dentro de la web. Por eso `Code.gs` sirve el audio con `?action=file&id=…`.

## Si algo no suena / no se ve

1. Pega el `Code.gs` nuevo y publica **Nueva versión** del `/exec` (obligatorio para el audio).
2. Vuelve a sincronizar (**Invitación → Sincronizar medios desde Drive**).
3. En cada archivo de música/foto: **Cualquier persona con el enlace → Lector**.
4. Abre una URL de Medios en una pestaña nueva:
   - OK = descarga el mp3 o enseña la foto
   - MAL = login de Google (sigue privado)
5. Prueba el proxy:  
   `TU_/exec?action=file&id=ID_DEL_MP3`  
   debe devolver JSON con `"ok":true` y `"data":"..."`.
6. Recarga la invitación y toca el sello (sin ese gesto el navegador no deja sonar).
7. Canciones mejor **por debajo de ~8 MB**.
