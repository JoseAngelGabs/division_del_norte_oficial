{
const $ = id => document.getElementById(id), todos = (s, p = document) => [...p.querySelectorAll(s)];
const pesos = n => '$' + n.toLocaleString('es-MX');

// Catálogo: precio al público de la presentación comercial (mínimo sugerido, $900)
const catalogo = [
  { id: 'botella', nombre: 'Botella', detalle: '750 ml', precio: 900, foto: 'media/botella.jpg' },
  { id: 'caja6', nombre: 'Caja de 6', detalle: '6 botellas de 750 ml', precio: 5400, foto: 'media/caja6.jpg' },
];
const pasos = [
  ['28 h', 'En horno de mampostería', 'El agave se cuece en un horno de 20 toneladas.'],
  ['24 h', 'De reposo', 'El agave cocido descansa antes de la molienda.'],
  ['4', 'Pasos de molienda', 'Un tren tradicional extrae los jugos con suavidad.'],
  ['96 h', 'De fermentación', 'En acero inoxidable, con levadura silvestre y de champagne.'],
  ['2', 'Destilaciones en cobre', 'Tres cortes en cada una. Solo se conserva el corazón.'],
  ['38%', 'De alcohol', 'Agua de pozo profundo, filtrado en celulosa y a la botella.'],
];
$('pasos').innerHTML = pasos.map(([n, t, d]) => `<li><b>${n}</b><h3>${t}</h3><p>${d}</p></li>`).join('');
$('opciones').innerHTML = catalogo.map((p, i) => `<label for="op-${p.id}"><input type="radio" name="op" id="op-${p.id}" value="${p.id}" ${i ? '' : 'checked'}><b>${p.nombre}</b><span>${p.detalle}</span><i>${pesos(p.precio)}</i></label>`).join('');

$('tarjetas').innerHTML = catalogo.map(p => `<li><a href="#${p.id}"><img src="${p.foto}" alt="${p.nombre} de Tequila Blanco División del Norte"></a><div><h2><a href="#${p.id}">${p.nombre}</a></h2><p>${p.detalle}</p></div><b>${pesos(p.precio)}</b><div class="fila"><button class="boton" type="button" data-mas="${p.id}">Agregar al pedido</button><a class="liga" href="#${p.id}">Ver detalle</a></div></li>`).join('');

// Estado del pedido
const campos = ['nombre', 'tel', 'calle', 'cp', 'ciudad'];
let pedido = {}, cant = 1, paso = 0, abierto = false;
try { pedido = JSON.parse(localStorage.getItem('ddn-pedido')) || {}; } catch {}
const total = () => catalogo.reduce((s, p) => s + p.precio * (pedido[p.id] || 0), 0);
const elegido = () => catalogo.find(p => $('op-' + p.id).checked);

function pintar() {
  $('cant').textContent = cant; $('total').textContent = pesos(elegido().precio * cant);
  const lleva = catalogo.filter(p => pedido[p.id] > 0);
  $('cuenta').textContent = lleva.reduce((s, p) => s + pedido[p.id], 0);
  $('lista').innerHTML = lleva.map(p => `<li><img src="${p.foto}" alt=""><div><strong>${p.nombre}</strong><br>${p.detalle}<div class="cantidad"><button type="button" data-id="${p.id}" data-s="-1" aria-label="Quitar ${p.nombre}">−</button><output>${pedido[p.id]}</output><button type="button" data-id="${p.id}" data-s="1" aria-label="Agregar ${p.nombre}">+</button></div></div><strong>${pesos(p.precio * pedido[p.id])}</strong></li>`).join('');
  $('vacio').hidden = lleva.length > 0; $('suma').hidden = $('a-envio').hidden = !lleva.length;
  todos('[data-total]').forEach(e => e.textContent = pesos(total()));
  try { localStorage.setItem('ddn-pedido', JSON.stringify(pedido)); } catch {}
  guardar();
}
function ir(n) {
  paso = n; todos('[data-paso]').forEach(e => e.hidden = +e.dataset.paso !== n);
  todos('#avance li').forEach((e, i) => e.classList.toggle('ya', i <= n)); $('avance').hidden = n > 2;
  $('tcaja').textContent = ['Tu pedido', 'Envío', 'Pago', 'Pedido listo'][n];
  $('destino').textContent = `Se envía a ${$('nombre').value}, ${$('calle').value}, ${$('cp').value} ${$('ciudad').value}.`;
  $('caja').scrollTop = 0; guardar();
}
function abrir(n = 0) { ir(n); if (!$('caja').open) $('caja').showModal(); abierto = true; guardar(); }
function guardar() { self.claude?.hot?.snapshot(() => ({ cant, paso, abierto, mayor: $('mayor').checked, campos: campos.map(c => $(c).value), op: elegido().id })); }

$('tarjetas').addEventListener('click', e => { const id = e.target.dataset.mas; if (id) { pedido[id] = (pedido[id] || 0) + 1; pintar(); abrir(); } });
$('compra').addEventListener('change', () => { $('giro').hidden = elegido().id !== 'botella'; $('grupo').hidden = !$('giro').hidden; pintar(); });
$('compra').addEventListener('click', e => { const d = e.target.dataset.d; if (d) { cant = Math.min(99, Math.max(1, cant + +d)); pintar(); } });
$('compra').addEventListener('submit', e => { e.preventDefault(); const p = elegido(); pedido[p.id] = (pedido[p.id] || 0) + cant; cant = 1; pintar(); abrir(); });
$('lista').addEventListener('click', e => { const { id, s } = e.target.dataset; if (id) { pedido[id] = Math.max(0, pedido[id] + +s); pintar(); } });
$('abrir').addEventListener('click', () => abrir());
$('cerrar').addEventListener('click', () => $('caja').close());
$('caja').addEventListener('close', () => { abierto = false; guardar(); });
$('caja').addEventListener('click', e => { if (e.target === $('caja') && e.clientX < $('caja').getBoundingClientRect().left) $('caja').close(); if (e.target.dataset.ir) ir(+e.target.dataset.ir); });
$('a-envio').addEventListener('click', () => ir(1));
$('envio').addEventListener('input', e => { e.target.classList.remove('mal'); $('error').textContent = ''; guardar(); });
$('envio').addEventListener('submit', e => {
  e.preventDefault();
  const avisos = { nombre: 'Escribe tu nombre.', tel: 'El teléfono lleva 10 dígitos.', calle: 'Escribe tu calle y número.', cp: 'El código postal lleva 5 dígitos.', ciudad: 'Escribe tu ciudad y estado.', mayor: 'Confirma que recibe un mayor de edad.' };
  const mal = Object.keys(avisos).filter(c => !$(c).checkValidity() || (c === 'tel' && $(c).value.replace(/\D/g, '').length !== 10));
  Object.keys(avisos).forEach(c => $(c).classList.toggle('mal', mal.includes(c)));
  $('error').textContent = mal.length ? avisos[mal[0]] : '';
  if (mal.length) $(mal[0]).focus(); else ir(2);
});
$('pagar').addEventListener('click', () => {
  $('resumen').textContent = `${catalogo.filter(p => pedido[p.id]).map(p => `${pedido[p.id]} × ${p.nombre}`).join(', ')}. Total: ${pesos(total())}. No se hizo ningún cobro.`;
  pedido = {}; $('envio').reset(); pintar(); ir(3);
});
$('fin').addEventListener('click', () => $('caja').close());

// Proceso
const mover = d => $('pasos').scrollBy({ left: d * $('pasos').firstElementChild.offsetWidth, behavior: 'smooth' });
$('ant').addEventListener('click', () => mover(-1)); $('sig').addEventListener('click', () => mover(1));
$('pasos').addEventListener('keydown', e => { if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { e.preventDefault(); mover(e.key === 'ArrowLeft' ? -1 : 1); } });

// Videos
const quieto = matchMedia('(prefers-reduced-motion:reduce)').matches, servir = () => { $('servir').currentTime = 0; $('servir').play().catch(() => {}); };
if (quieto) todos('video').forEach(v => { v.autoplay = false; v.pause(); });
if (quieto) $('servir').poster = 'media/servir.jpg';
$('otro').addEventListener('click', servir);

// Mayoría de edad
let mayor = false; try { mayor = localStorage.getItem('ddn-mayor') === '1'; } catch {}
const entrar = () => { document.body.classList.remove('espera'); if (!quieto) servir(); };
if (mayor) entrar(); else { document.body.classList.add('espera'); $('edad').showModal(); }
$('edad').addEventListener('cancel', e => e.preventDefault());
$('si').addEventListener('click', () => {
  try { localStorage.setItem('ddn-mayor', '1'); } catch {}
  $('edad').classList.add('sale'); entrar();
  setTimeout(() => $('edad').close(), quieto ? 0 : 700);
});
$('no').addEventListener('click', () => { $('menor').hidden = false; });

// Páginas: presentación, catálogo y producto
function ruta() {
  const h = location.hash.slice(1), p = catalogo.find(x => x.id === h), v = p ? 'producto' : h === 'catalogo' ? 'catalogo' : 'presentacion';
  todos('[data-vista]').forEach(e => e.hidden = e.dataset.vista !== v);
  if (p) { $('op-' + p.id).checked = true; $('compra').dispatchEvent(new Event('change')); }
  if (v === 'presentacion' && h && h !== 'inicio') $(h)?.scrollIntoView(); else scrollTo({ top: 0, behavior: 'instant' });
  todos('video').forEach(x => { if (!quieto && x.loop) x.closest('[hidden]') ? x.pause() : x.play().catch(() => {}); });
}
addEventListener('hashchange', ruta);

const inicio = d => {
  if (d?.campos) { campos.forEach((c, i) => $(c).value = d.campos[i]); $('mayor').checked = d.mayor; cant = d.cant; $('op-' + d.op).checked = true; if (d.abierto && $('edad').open === false) { pintar(); abrir(d.paso); } }
  pintar();
};
ruta(); inicio(); self.claude?.hot?.ready?.(d => { if (d?.campos) inicio(d); });
}
