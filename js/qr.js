import qrcode from './qr-lib.js';
// Dibuja un código QR como SVG
export default t => { const q = qrcode(0, 'L'); q.addData(t); q.make(); return q.createSvgTag({ cellSize: 4, margin: 0, scalable: true }).replace('<svg ', '<svg style="display:block;width:100%" '); };
