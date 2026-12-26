// Instalar la app en la pantalla de inicio, cuando el navegador lo permite.
let ev = null;
export const sePuede = () => !!ev && !matchMedia('(display-mode: standalone)').matches;
addEventListener('beforeinstallprompt', e => { e.preventDefault(); ev = e; document.dispatchEvent(new Event('instalable')); });
addEventListener('appinstalled', () => { ev = null; document.dispatchEvent(new Event('instalable')); });
export async function instalar() { if (!ev) return ''; ev.prompt(); const { outcome } = await ev.userChoice; ev = null; return outcome; }
