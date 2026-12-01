/* ===== STYLE HUB — Vanilla JS ===== */

/* ---------- Data ---------- */
const U = id => `https://images.unsplash.com/photo-${id}?w=600&q=80`;
const PRODUCTS = [
  {id:1, name:'Ivory Silk Saree',      gender:'Women', style:'Traditional', price:5400, old:7200, rating:5, isNew:true,  img:U('1610030469983-98e550d6193c')},
  {id:2, name:'Emerald Evening Dress', gender:'Women', style:'Western',     price:3800, old:5500, rating:5, isNew:true,  img:U('1496747611176-843222e1e57c')},
  {id:3, name:'Blush Wrap Midi',       gender:'Women', style:'Casual',      price:2100, old:2800, rating:4, isNew:false, img:U('1515886657613-9f3515b0c78f')},
  {id:4, name:'Gold Zari Anarkali',    gender:'Women', style:'Traditional', price:4600, old:6900, rating:5, isNew:false, img:U('1583391733956-3750e0ff4e8b')},
  {id:5, name:'Charcoal Slim Blazer',  gender:'Men',   style:'Western',     price:4200, old:6000, rating:5, isNew:true,  img:U('1507679799987-c73779587ccf')},
  {id:6, name:'Cream Sherwani Kurta',  gender:'Men',   style:'Traditional', price:3500, old:4800, rating:4, isNew:false, img:U('1617137968427-85924c800a22')},
  {id:7, name:'Everyday Linen Shirt',  gender:'Men',   style:'Casual',      price:1400, old:1900, rating:4, isNew:false, img:U('1593030761757-71fae45fa0e7')},
  {id:8, name:'Camel Wool Overcoat',   gender:'Men',   style:'Western',     price:5900, old:8200, rating:5, isNew:true,  img:U('1539533018447-63fcce2678e3')},
  {id:9, name:'Party Tulle Frock',     gender:'Kids',  style:'Western',     price:1800, old:2600, rating:5, isNew:true,  img:U('1503944583220-79d8926ad5e2')},
  {id:10,name:'Mini Silk Lehenga',     gender:'Kids',  style:'Traditional', price:2400, old:3400, rating:5, isNew:false, img:U('1519238263530-99bdd11df2ea')},
  {id:11,name:'Playtime Cotton Set',   gender:'Kids',  style:'Casual',      price:900,  old:1300, rating:4, isNew:false, img:U('1471286174890-9c112ffca5b4')},
  {id:12,name:'Denim Shirt Dress',     gender:'Women', style:'Casual',      price:1900, old:2700, rating:4, isNew:false, img:U('1434389677669-e08b4cac3105')}
];
const COLLECTIONS = [
  {cat:'Men',         label:"Men's Fashion",   img:U('1507679799987-c73779587ccf')},
  {cat:'Women',       label:"Women's Fashion", img:U('1496747611176-843222e1e57c')},
  {cat:'Kids',        label:'Kids Collection', img:U('1503944583220-79d8926ad5e2')},
  {cat:'Traditional', label:'Traditional Wear',img:U('1610030469983-98e550d6193c')},
  {cat:'Western',     label:'Western Wear',    img:U('1539533018447-63fcce2678e3')},
  {cat:'Casual',      label:'Casual Wear',     img:U('1434389677669-e08b4cac3105')}
];
const CHIPS = ['All','Men','Women','Kids','Traditional','Western','Casual','New','Sale'];

/* ---------- State (persisted in LocalStorage) ---------- */
const load = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
let cart = load('sh_cart', []);        // [{id, qty}]
let wish = load('sh_wish', []);        // [id, id…]
const filter = {cat:'All', query:'', max:6000};

/* ---------- Helpers ---------- */
const $ = s => document.querySelector(s);
const inr = n => '₹' + n.toLocaleString('en-IN');
const find = id => PRODUCTS.find(p => p.id === id);
const stars = n => '★'.repeat(n) + '☆'.repeat(5 - n);
const pct = p => Math.round((1 - p.price / p.old) * 100);
const save = () => { localStorage.setItem('sh_cart', JSON.stringify(cart)); localStorage.setItem('sh_wish', JSON.stringify(wish)); };
const imgTag = (src, alt) => `<img src="${src}" alt="${alt}" loading="lazy" onerror="this.style.display='none'">`;

let toastTimer;
function toast(msg){
  const t = $('#toast'); t.textContent = msg; t.classList.add('show');
  clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.remove('show'), 2200);
}

/* ---------- Collections & filter chips ---------- */
$('#collectionGrid').innerHTML = COLLECTIONS.map(c =>
  `<div class="col" data-cat="${c.cat}" tabindex="0" role="button">${imgTag(c.img, c.label)}<span>${c.label}</span></div>`).join('');

$('#chips').innerHTML = CHIPS.map(c =>
  `<button class="chip" data-cat="${c}">${c === 'New' ? 'New Arrivals' : c}</button>`).join('');

function setCategory(cat){
  filter.cat = cat;
  renderProducts();
  $('#shop').scrollIntoView({behavior:'smooth'});
}

/* ---------- Products ---------- */
function renderProducts(){
  const q = filter.query.toLowerCase();
  const list = PRODUCTS.filter(p => {
    const catOk = filter.cat === 'All' || p.gender === filter.cat || p.style === filter.cat ||
                  (filter.cat === 'New' && p.isNew) || (filter.cat === 'Sale' && pct(p) >= 30);
    const textOk = !q || `${p.name} ${p.gender} ${p.style}`.toLowerCase().includes(q);
    return catOk && textOk && p.price <= filter.max;
  });
  document.querySelectorAll('.chip').forEach(c => c.classList.toggle('active', c.dataset.cat === filter.cat));
  $('#productGrid').innerHTML = list.length ? list.map(p => `
    <article class="card">
      <div class="card-img">${imgTag(p.img, p.name)}
        <span class="tag">${p.isNew ? 'New' : '-' + pct(p) + '%'}</span>
        <button class="heart ${wish.includes(p.id) ? 'on' : ''}" data-wish="${p.id}" aria-label="Wishlist">
          <i class="${wish.includes(p.id) ? 'fa-solid' : 'fa-regular'} fa-heart"></i></button>
      </div>
      <div class="card-body">
        <div class="cat">${p.gender} · ${p.style}</div>
        <h3>${p.name}</h3>
        <div class="stars" aria-label="${p.rating} out of 5">${stars(p.rating)}</div>
        <div class="price"><b>${inr(p.price)}</b><s>${inr(p.old)}</s></div>
        <div class="card-btns">
          <button class="btn btn-outline" data-add="${p.id}">Add to Cart</button>
          <button class="btn btn-dark" data-buy="${p.id}">Buy Now</button>
        </div>
      </div>
    </article>`).join('') : '<p class="empty">No products match your filters. Try a different search or raise the price limit.</p>';
}

/* ---------- Wishlist ---------- */
function toggleWish(id){
  wish = wish.includes(id) ? wish.filter(w => w !== id) : [...wish, id];
  save(); renderProducts(); updateCounts();
  toast(wish.includes(id) ? 'Added to wishlist' : 'Removed from wishlist');
}

/* ---------- Cart ---------- */
function addToCart(id, silent){
  const item = cart.find(c => c.id === id);
  item ? item.qty++ : cart.push({id, qty:1});
  save(); renderCart();
  if (!silent) toast(`${find(id).name} added to cart`);
}
function changeQty(id, d){
  const item = cart.find(c => c.id === id);
  if (!item) return;
  item.qty += d;
  if (item.qty < 1) cart = cart.filter(c => c.id !== id);
  save(); renderCart();
}
function removeItem(id){ cart = cart.filter(c => c.id !== id); save(); renderCart(); }

function renderCart(){
  $('#cartItems').innerHTML = cart.length ? cart.map(c => {
    const p = find(c.id);
    return `<div class="ci">${imgTag(p.img, p.name)}
      <div><h4>${p.name}</h4><small>${inr(p.price)}</small>
        <div class="qty"><button data-dec="${p.id}" aria-label="Decrease">−</button><span>${c.qty}</span><button data-inc="${p.id}" aria-label="Increase">+</button></div></div>
      <button class="rm" data-rm="${p.id}" aria-label="Remove"><i class="fa-regular fa-trash-can"></i></button></div>`;
  }).join('') : '<p class="empty">Your cart is empty. Add something you love.</p>';
  $('#cartTotal').textContent = inr(cart.reduce((s, c) => s + find(c.id).price * c.qty, 0));
  updateCounts();
}
function updateCounts(){
  $('#cartCount').textContent = cart.reduce((s, c) => s + c.qty, 0);
  $('#wishCount').textContent = wish.length;
}
const openCart  = () => { $('#drawer').classList.add('open'); $('#overlay').classList.add('show'); };
const closeCart = () => { $('#drawer').classList.remove('open'); $('#overlay').classList.remove('show'); };

/* ---------- Auth modal ---------- */
const authModal = $('#authModal');
const openAuth  = () => authModal.classList.add('show');
const closeAuth = () => authModal.classList.remove('show');
function showUser(name){ if (name) $('#authBtn').textContent = 'Hi, ' + name.split(' ')[0]; }
showUser(load('sh_user', ''));

/* ---------- Event delegation ---------- */
document.addEventListener('click', e => {
  const t = e.target.closest('button, a, .col'); if (!t) return;
  const d = t.dataset;
  if (d.add)  addToCart(+d.add);
  if (d.buy)  { addToCart(+d.buy, true); openCart(); }
  if (d.wish) toggleWish(+d.wish);
  if (d.inc)  changeQty(+d.inc, 1);
  if (d.dec)  changeQty(+d.dec, -1);
  if (d.rm)   removeItem(+d.rm);
  if (d.cat && !t.classList.contains('chip')) { e.preventDefault(); setCategory(d.cat); $('#links').classList.remove('open'); }
  if (t.classList.contains('chip')) { filter.cat = d.cat; renderProducts(); }
  if (d.tab) {
    document.querySelectorAll('.tab').forEach(b => b.classList.toggle('active', b === t));
    $('#loginForm').hidden = d.tab !== 'login'; $('#signupForm').hidden = d.tab !== 'signup';
  }
  if (t.matches('#links a:not([data-cat])')) $('#links').classList.remove('open');
});
document.addEventListener('keydown', e => {
  if (e.key === 'Enter' && e.target.classList.contains('col')) setCategory(e.target.dataset.cat);
  if (e.key === 'Escape') { closeCart(); closeAuth(); }
});

$('#cartBtn').onclick = openCart;
$('#closeCart').onclick = $('#overlay').onclick = closeCart;
$('#wishBtn').onclick = () => { filter.cat = 'All'; filter.query = ''; $('#searchInput').value = '';
  const saved = PRODUCTS.filter(p => wish.includes(p.id)).map(p => p.name);
  toast(saved.length ? 'Wishlist: ' + saved.join(', ') : 'Your wishlist is empty'); };
$('#authBtn').onclick = openAuth;
$('#closeAuth').onclick = closeAuth;
authModal.onclick = e => { if (e.target === authModal) closeAuth(); };
$('#burger').onclick = () => $('#links').classList.toggle('open');
$('#searchBtn').onclick = () => { const b = $('#searchbar'); b.classList.toggle('open'); if (b.classList.contains('open')) $('#searchInput').focus(); };

/* Search + price filter */
$('#searchInput').oninput = e => { filter.query = e.target.value.trim(); renderProducts(); if (filter.query) $('#shop').scrollIntoView({behavior:'smooth'}); };
$('#priceRange').oninput = e => { filter.max = +e.target.value; $('#priceVal').textContent = inr(filter.max); renderProducts(); };

/* Forms */
$('#loginForm').onsubmit = e => { e.preventDefault(); closeAuth(); toast('Logged in successfully'); e.target.reset(); };
$('#signupForm').onsubmit = e => {
  e.preventDefault(); const name = $('#suName').value.trim();
  localStorage.setItem('sh_user', JSON.stringify(name)); showUser(name);
  closeAuth(); toast('Account created. Welcome to Style Hub!'); e.target.reset();
};
$('#newsForm').onsubmit = e => { e.preventDefault(); toast('Subscribed! Check your inbox for 10% off.'); e.target.reset(); };
$('#contactForm').onsubmit = e => { e.preventDefault(); toast('Message sent. We will reply within 24 hours.'); e.target.reset(); };
$('#checkout').onclick = () => {
  if (!cart.length) return toast('Add items before checking out');
  cart = []; save(); renderCart(); closeCart(); toast('Order placed. Thank you for shopping!');
};

/* ---------- Init ---------- */
renderProducts();
renderCart();
