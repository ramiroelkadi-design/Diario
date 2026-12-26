# Mi diario

Diario personal que funciona sin internet, cifrado, para el teléfono y la compu. **Cada día tiene su cielo:** la app pinta el cielo real de la hora en que escribís (posición del sol y fase de la luna) y el clima es cómo te sentiste.

**Abrir:** https://ramiroelkadi-design.github.io/Diario/

## Qué hace

- **Escribir** con texto, voz, fotos, notas de voz, checklists, etiquetas y guías. Se guarda solo.
- **En un minuto:** ánimo, hábitos y una línea.
- **Todos los días:** la semana en siete cielos, racha que perdona un día cada siete, una pregunta según el momento, una pregunta que te dejás para mañana, aviso diario y doce cielos por descubrir.
- **Buscar** en todo, sin importar tildes ni mayúsculas, por persona, tema, clima, fecha o fotos.
- **Listas:** hábitos, pendientes con avances y cosas que se quieren evitar.
- **Números:** el año en cielos, ánimo semana a semana, personas, temas, horarios y resumen de cada mes.
- **Traer** un Doc de Google, un Word o texto suelto: separa las entradas por fecha.
- **Copia automática** en el propio Google Drive y varios equipos con el mismo diario.

## Privacidad

- Todo se cifra en el equipo con AES-GCM de 256 bits antes de guardarse. La llave sale de la contraseña (PBKDF2, 600.000 vueltas) o de la huella (WebAuthn PRF). Sin la contraseña, la huella o el código de recuperación no se puede leer nada.
- No hay servidores propios ni estadísticas de uso. Este repositorio tiene solo el código: ninguna entrada pasa por acá.
- La copia en Drive viaja ya cifrada a un script que corre en la cuenta de Google del dueño del diario. El script solo puede ver los archivos que él mismo crea.
- La versión para leer en Drive es opcional, viene apagada y no está cifrada.
- El dictado usa el reconocimiento de voz del navegador, que en Chrome procesa el audio en Google.

## Cómo está hecho

HTML, CSS y JavaScript sin dependencias ni compilación.

| Carpeta | Qué tiene |
|---|---|
| `js/` | Cifrado (`boveda`), estado, cielo en WebGL (`cielo`), cielos por descubrir (`raros`), copia (`copia`, `drive`), voz, importador |
| `vistas/` | Una pantalla por archivo |
| `google/` | El script de la copia en Drive y del aviso diario |
| `sw.js` | Uso sin internet, copia en segundo plano, avisos y «Compartir con Diario» |

Al cambiar cualquier archivo hay que subir el número de `V` en `sw.js`. Los teléfonos se actualizan solos cuando el diario está cerrado.

### Instalar el script de Google en otra cuenta

1. En [script.google.com](https://script.google.com) crear un proyecto y pegar los tres archivos de `google/`.
2. Implementar como **aplicación web**: ejecutar como *yo*, acceso *cualquier persona*. El script rechaza todo pedido que no traiga su llave.
3. Ejecutar `nuevoCodigo` y copiar el código que sale en el registro. Vale 30 días.
4. Agregar un activador por tiempo, cada 10 minutos, para `revisarAvisos`.
5. En el teléfono, abrir `https://…/Diario/#/conectar/<id de la implementación>/<código>`.

## Licencias

Tipografías Piazzolla (Juan Pablo del Peral, Huerta Tipográfica) y Archivo (Omnibus-Type), SIL Open Font License. Íconos [Phosphor](https://phosphoricons.com), MIT. Código QR de Kazuhiko Arase, MIT.
