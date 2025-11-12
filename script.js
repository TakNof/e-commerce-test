// === Configuración ===
const MONEDA = 'USD';
const TAX_RATE = 0.10;
const money = new Intl.NumberFormat('en-US', { style: 'currency', currency: MONEDA });

// === Dataset ===
const productos = [
  { id: 1, nombre: "Guantes Tácticos Antideslizantes", precio: 25.00, img: "https://res.cloudinary.com/hdtsjhzsw/image/upload/s--ipwgVwDa--/w_1804,h_2048,c_lpad,b_white,f_jpg/e5hhvp7w9mygparldrvu.tiff" },
  { id: 2, nombre: "Cuchillo de Supervivencia Militar", precio: 40.00, img: "https://m.media-amazon.com/images/I/91KbwPhG9XL.jpg" },
  { id: 3, nombre: "Kit de Primeros Auxilios Compacto", precio: 30.00, img: "https://cdn11.bigcommerce.com/s-mc2ixn/images/stencil/500x659/products/1027/3081/S.P.E.A.R.-Trauma-Kit-Black-Front__41006.1696631393.png?c=2" },
  { id: 4, nombre: "Brújula Profesional Militar", precio: 15.00, img: "https://m.media-amazon.com/images/I/717vYx70wXL._AC_UL320_.jpg" },
  { id: 5, nombre: "Navaja Multiusos 12 en 1", precio: 20.00, img: "https://m.media-amazon.com/images/I/71Jp2+GJGgL._AC_UF350,350_QL80_.jpg" },
  { id: 6, nombre: "Maleta Táctica Impermeable 45L", precio: 65.00, img: "https://us.picsilsport.com/cdn/shop/products/Shopify_326ace12-5110-4124-8374-4873e2e3cd88.jpg?v=1662027598&width=960" },
  { id: 7, nombre: "Linterna LED Recargable Táctica", precio: 18.00, img: "https://encrypted-tbn2.gstatic.com/shopping?q=tbn:ANd9GcR8JUIX_1W7hHzXwPxOEEf56pxJ-Y6_XcSZqO6uYZeH42AMoZ9EyDsmlXnH9cPhCXrFz5LxN_pa3dsrFGCqGXcFwqbfAWmMDGG-hMahWN86Fxd9USznUla4Clzrq2vCxHLLMstM891q6Bo&usqp=CAc" },
  { id: 8, nombre: "Kit de Supervivencia 20 en 1", precio: 55.00, img: "https://m.media-amazon.com/images/I/81uW763CAPL._AC_UF1000,1000_QL80_.jpg" },
  { id: 9, nombre: "Chaleco Táctico Modular", precio: 80.00, img: "https://m.media-amazon.com/images/I/81jTlRRxJ1L.jpg" },
  { id: 10, nombre: "Cantimplora Militar 1L con Funda", precio: 22.00, img: "https://m.media-amazon.com/images/I/51U2k5I17HL._AC_SX300_SY300_QL70_FMwebp_.jpg" }
];

// === Estado ===
let carrito = new Map();

// === Selectores ===
const el = {
  productos: document.getElementById('productos'),
  lista: document.getElementById('lista-carrito'),
  subtotal: document.getElementById('subtotal-text'),
  impuestos: document.getElementById('impuestos-text'),
  total: document.getElementById('total-text'),
  cantidad: document.getElementById('cantidad-carrito'),
  paypal: document.getElementById('paypal-button-container'),
  btnVaciar: document.getElementById('btn-vaciar'),
  btnFinal: document.getElementById('btn-finalizar')
};

// === Render productos ===
function renderProductos() {
  el.productos.innerHTML = '';
  productos.forEach(p => {
    const div = document.createElement('div');
    div.className = 'producto';
    div.innerHTML = `
      <img src="${p.img}" alt="${p.nombre}" />
      <h3>${p.nombre}</h3>
      <p><strong>${money.format(p.precio)}</strong></p>
      <button data-add="${p.id}">Agregar al carrito</button>`;
    el.productos.appendChild(div);
  });
}

// === Carrito ===
function add(id) {
  const p = productos.find(x => x.id === id);
  if (!p) return;
  const item = carrito.get(id);
  item ? item.cantidad++ : carrito.set(id, { ...p, cantidad: 1 });
  persist(); pintarCarrito();
}

function dec(id) {
  const it = carrito.get(id);
  if (!it) return;
  it.cantidad--;
  if (it.cantidad <= 0) carrito.delete(id);
  persist(); pintarCarrito();
}

function del(id) {
  carrito.delete(id);
  persist(); pintarCarrito();
}

function totales() {
  const subtotal = [...carrito.values()].reduce((a, i) => a + i.precio * i.cantidad, 0);
  const impuestos = subtotal * TAX_RATE;
  const total = subtotal + impuestos;
  const cantidad = [...carrito.values()].reduce((a, i) => a + i.cantidad, 0);
  return { subtotal, impuestos, total, cantidad };
}

// === Persistencia ===
function persist() {
  localStorage.setItem('carrito', JSON.stringify(Array.from(carrito.entries())));
}

function load() {
  const data = localStorage.getItem('carrito');
  if (data) carrito = new Map(JSON.parse(data));
}

// === Pintar carrito ===
function pintarCarrito() {
  el.lista.innerHTML = '';
  carrito.forEach(it => {
    const li = document.createElement('li');
    li.innerHTML = `
      <span>${it.nombre} - ${money.format(it.precio)} x ${it.cantidad}</span>
      <div class="qty">
        <button data-dec="${it.id}">−</button>
        <button data-inc="${it.id}">+</button>
        <button data-del="${it.id}">❌</button>
      </div>`;
    el.lista.appendChild(li);
  });

  const { subtotal, impuestos, total, cantidad } = totales();
  el.subtotal.textContent = money.format(subtotal);
  el.impuestos.textContent = money.format(impuestos);
  el.total.textContent = money.format(total);
  el.cantidad.textContent = cantidad;

  el.paypal.style.display = total > 0 ? 'block' : 'none';
  renderPayPal(total);
}

// === PayPal Sandbox ===
let paypalRenderedTotal = null;
function renderPayPal(total) {
  if (!window.paypal) return;
  if (total <= 0) { paypalRenderedTotal = null; el.paypal.innerHTML = ''; return; }
  if (paypalRenderedTotal === total && el.paypal.childElementCount > 0) return;

  paypalRenderedTotal = total;
  el.paypal.innerHTML = '';
  paypal.Buttons({
    style: { layout: 'vertical' },
    createOrder: (data, actions) => actions.order.create({
      purchase_units: [{ amount: { value: total.toFixed(2), currency_code: MONEDA } }]
    }),
    onApprove: (data, actions) => actions.order.capture().then(det => {
      alert(`✅ ¡Gracias ${det.payer.name.given_name}! Tu pago fue aprobado.`);
      carrito.clear(); persist(); pintarCarrito();
    }),
    onError: err => { console.error(err); alert('Error con PayPal. Intenta de nuevo.'); }
  }).render('#paypal-button-container');
}

// === Eventos ===
document.addEventListener('click', e => {
  const addBtn = e.target.closest('[data-add]');
  const incBtn = e.target.closest('[data-inc]');
  const decBtn = e.target.closest('[data-dec]');
  const delBtn = e.target.closest('[data-del]');
  if (addBtn) add(+addBtn.dataset.add);
  if (incBtn) add(+incBtn.dataset.inc);
  if (decBtn) dec(+decBtn.dataset.dec);
  if (delBtn) del(+delBtn.dataset.del);
});

el.btnVaciar.addEventListener('click', () => {
  if (confirm('¿Vaciar carrito?')) { carrito.clear(); persist(); pintarCarrito(); }
});

el.btnFinal.addEventListener('click', () => {
  if (carrito.size === 0) return alert('Carrito vacío.');
  alert('🎮 Pedido confirmado (simulación).');
  carrito.clear(); persist(); pintarCarrito();
});

// === Init ===
(function init() {
  load();
  renderProductos();
  pintarCarrito();
})();