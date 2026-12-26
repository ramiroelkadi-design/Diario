# Mi diario

Diario personal para el celular. Se instala desde el navegador, funciona sin internet y guarda todo cifrado en el teléfono.

**Este repositorio tiene solo el programa.** Las entradas, fotos y contraseñas nunca se suben acá. No agregues copias de seguridad ni tu Doc a este repositorio: es público.

## Publicar

Settings → Pages → Deploy from a branch → `main` / `(root)`. Queda en `https://USUARIO.github.io/Diario/`.

## Archivos

- `boveda.js`: cifrado (AES-GCM 256, PBKDF2 con 600.000 vueltas, huella por WebAuthn), almacenamiento y copias.
- `importar.js`: lee .docx, .txt y .html y los separa por fecha.
- `app.js`, `app.css`, `index.html`: pantallas.
- `sw.js`: uso sin conexión. Al cambiar cualquier archivo hay que subir el número de `V`.

## Seguridad

- Sin la contraseña, la huella o el código de recuperación, los datos no se pueden leer.
- La copia de seguridad va cifrada con la contraseña vigente al momento de hacerla.
- `index.html` bloquea por CSP cualquier conexión a otros sitios. El dictado por voz lo resuelve el navegador (en Chrome, el audio pasa por Google).
