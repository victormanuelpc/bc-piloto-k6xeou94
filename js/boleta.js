// Dibuja la boleta digital sobre la imagen original (1280 x 540) y la descarga.
export const p3 = (n) => String(n).padStart(3, '0');
export const par = (n) => (n <= 475 ? 975 - n : 1475 - n);
export const codigoDe = (n, k) => `BC-${p3(n)}-${String(k || '').slice(-4).toUpperCase()}`;

let base = null;
function cargarBase() {
  if (!base) base = new Promise((ok, mal) => { const i = new Image(); i.onload = () => ok(i); i.onerror = mal; i.src = 'img/boleta_base.jpg'; });
  return base;
}
function recortar(ctx, txt, ancho) {
  let t = String(txt || '');
  while (t.length > 3 && ctx.measureText(t).width > ancho) t = t.slice(0, -1);
  return t === String(txt || '') ? t : t.trim() + '…';
}

// datos: { n, nombre, celular, k, pagada }
export async function dibujarBoleta(canvas, d) {
  const img = await cargarBase();
  canvas.width = 1280; canvas.height = 540;
  const c = canvas.getContext('2d');
  c.drawImage(img, 0, 0, 1280, 540);
  const rojo = '#d61622', azul = '#103496';
  const n1 = p3(d.n), n2 = p3(par(d.n));
  c.textBaseline = 'top';
  // números principales
  c.fillStyle = '#fff'; c.fillRect(720, 300, 110, 50); c.fillRect(1090, 300, 110, 50);
  c.fillStyle = rojo; c.font = 'bold 40px Arial, Helvetica, sans-serif';
  c.fillText(n1, 722, 304); c.fillText(n2, 1092, 304);
  // talón (texto vertical)
  c.fillStyle = '#fff'; c.beginPath();
  if (c.roundRect) c.roundRect(32, 24, 250, 492, 14); else c.rect(32, 24, 250, 492);
  c.fill();
  c.save(); c.translate(36, 30 + 480); c.rotate(-Math.PI / 2);
  c.fillStyle = rojo; c.font = 'bold 34px Arial, Helvetica, sans-serif';
  c.fillText('Nº ' + n1, 10, 15); c.fillText('Nº ' + n2, 270, 15);
  c.fillStyle = azul; c.font = '24px Arial, Helvetica, sans-serif';
  c.fillText(recortar(c, 'Nombre: ' + d.nombre, 460), 10, 95);
  c.fillText(recortar(c, 'Celular: ' + d.celular, 460), 10, 140);
  c.fillStyle = '#5a5a5a'; c.font = 'bold 20px Arial, Helvetica, sans-serif';
  c.fillText('Código: ' + codigoDe(d.n, d.k), 10, 190);
  c.restore();
  // sello
  const verde = 'rgba(20,150,70,.75)', rojoS = 'rgba(214,22,34,.72)';
  const color = d.pagada ? verde : rojoS;
  const texto = d.pagada ? 'PAGÓ' : 'DEBE';
  c.save(); c.translate(1095, 215); c.rotate(-10 * Math.PI / 180);
  c.strokeStyle = color; c.lineWidth = 8; c.beginPath();
  if (c.roundRect) c.roundRect(-150, -58, 300, 116, 18); else c.rect(-150, -58, 300, 116);
  c.stroke();
  c.fillStyle = color; c.font = 'bold 66px Arial, Helvetica, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
  c.fillText(texto, 0, 4);
  c.restore();
  if (!d.pagada) {
    c.save(); c.font = 'bold 19px Arial, Helvetica, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
    const msg = 'PENDIENTE DE PAGO: no entra en sorteo hasta que se confirme';
    const w = c.measureText(msg).width + 28;
    c.fillStyle = '#d61622'; c.beginPath();
    if (c.roundRect) c.roundRect(780 - w / 2, 2, w, 30, 15); else c.rect(780 - w / 2, 2, w, 30);
    c.fill(); c.fillStyle = '#fff'; c.fillText(msg, 780, 18); c.restore();
  }
  return canvas;
}

export function descargarCanvas(canvas, nombre) {
  const a = document.createElement('a');
  a.download = nombre; a.href = canvas.toDataURL('image/png');
  document.body.appendChild(a); a.click(); a.remove();
}
