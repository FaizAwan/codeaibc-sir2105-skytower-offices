const WA = '923012481127';
const $ = s => document.querySelector(s);
const sar = n => 'SAR ' + Math.round(n).toLocaleString('en-US');

const TYPES = {
  hot:       { name:'Hot Desk',       rate:950,  img:'assets/hotdesk.jpg',   desc:'Any open desk in the sky lounge. Arrive with a laptop, leave with the city below you.' },
  dedicated: { name:'Dedicated Desk', rate:1650, img:'assets/dedicated.jpg', desc:'Your own desk, chair and locker by the glass — set up once, yours every day.' },
  suite:     { name:'Private Suite',  rate:3200, img:'assets/suite.jpg',     desc:'A lockable glass suite with skyline views, lounge corner and your name on the door.' }
};
const SPACES = [
  { key:'hot',       tag:'Flexible',  name:'Hot Desk',       desc:TYPES.hot.desc,       price:'SAR 950',   unit:'per desk / month', action:'select' },
  { key:'dedicated', tag:'Most loved',name:'Dedicated Desk', desc:TYPES.dedicated.desc, price:'SAR 1,650', unit:'per desk / month', action:'select' },
  { key:'suite',     tag:'Private',   name:'Private Suite',  desc:TYPES.suite.desc,     price:'SAR 3,200', unit:'per desk / month', action:'select' },
  { key:'meeting',   tag:'By the hour',name:'Meeting Room',  desc:'Glass-walled rooms for 6–10 with screens, whiteboards and Arabic coffee service.', price:'SAR 180', unit:'per hour', img:'assets/meeting.jpg', action:'addon', addon:'meeting' },
  { key:'boardroom', tag:'Executive', name:'The Boardroom',  desc:'A 16-seat boardroom over King Fahd Road for the meetings that decide the year.', price:'SAR 450', unit:'per hour', img:'assets/boardroom.jpg', action:'addon', addon:'meeting' },
  { key:'lounge',    tag:'Members',   name:'Sky Lounge',     desc:'Sofas, majlis corner and sunset views — included with every membership.', price:'Included', unit:'with any desk', img:'assets/lounge.jpg', action:'scroll' }
];
const ADDONS = {
  meeting: { name:'Meeting room hours', unit:'per hour',    price:180, img:'assets/meeting.jpg', desc:'Extra glass meeting-room time beyond your included hours, with screen and coffee.' },
  parking: { name:'Reserved parking',   unit:'per month',   price:450, img:'assets/reception.jpg', desc:'A numbered basement space by the lift lobby, with valet on weekdays.' },
  locker:  { name:'Private locker',     unit:'per month',   price:120, img:'assets/focus.jpg',   desc:'A full-height lockable locker for files, gym kit and the second suit.' }
};

const state = { type:'dedicated', desks:4, months:6, cart:{} };
const DISCOUNT = { 1:0, 6:0.10, 12:0.18 };

function calc(){
  const t = TYPES[state.type];
  const base = t.rate * state.desks;
  const disc = base * DISCOUNT[state.months];
  const monthly = base - disc;
  const addonsTotal = Object.entries(state.cart).reduce((a,[k,q]) => a + ADDONS[k].price * q, 0);
  return { t, base, disc, monthly, total: monthly * state.months, addonsTotal };
}

function helperText(){
  const { t, monthly } = calc();
  let size;
  if (state.desks === 1) size = 'Perfect for a solo founder testing the tower.';
  else if (state.desks <= 4) size = 'A tight founding team — everyone within arm\u2019s reach.';
  else if (state.desks <= 12) size = 'A growing department. Suites on this floor hold up to 12 comfortably.';
  else if (state.desks <= 25) size = 'A full wing of the floor — ask us about a private entrance.';
  else size = 'That is a headquarters move. Our team will plan the floor with you.';
  const term = state.months === 1 ? 'One month, no lock-in — extend any time.'
    : state.months === 6 ? 'Six months saves 10% every month.'
    : 'Twelve months is our best rate — 18% saved, price locked for the year.';
  return `${state.desks} ${t.name} desk${state.desks>1?'s':''} at ${sar(monthly)} a month. ${size} ${term}`;
}

function renderCalc(){
  const c = calc();
  document.querySelectorAll('.type-card').forEach(el =>
    el.classList.toggle('active', el.dataset.type === state.type));
  document.querySelectorAll('.term').forEach(el =>
    el.classList.toggle('active', Number(el.dataset.months) === state.months));
  $('#desk-count').textContent = state.desks;
  $('#desk-slider').value = state.desks;
  $('#calc-helper').textContent = helperText();
  $('#sum-type').textContent = c.t.name;
  $('#sum-desks').textContent = `${state.desks} desk${state.desks>1?'s':''} × ${sar(c.t.rate)}`;
  $('#sum-base').textContent = sar(c.base);
  const pct = Math.round(DISCOUNT[state.months] * 100);
  $('#sum-disc-label').textContent = pct ? `${state.months}-month term discount (${pct}%)` : 'Term discount';
  $('#sum-disc').textContent = pct ? '− ' + sar(c.disc) : sar(0);
  $('#sum-addons').textContent = sar(c.addonsTotal);
  $('#sum-monthly').textContent = sar(c.monthly);
  $('#sum-total-label').textContent = `Total for ${state.months} month${state.months>1?'s':''}`;
  $('#sum-total').textContent = sar(c.total);
  $('#sum-note').textContent = c.disc
    ? `You save ${sar(c.disc * state.months)} over the term versus the monthly rate.`
    : 'Switch to 6 or 12 months to unlock a term discount.';
}

function renderTypes(){
  $('#type-cards').innerHTML = Object.entries(TYPES).map(([k,t]) => `
    <button class="type-card" data-type="${k}" role="radio" aria-checked="${k===state.type}">
      <h3>${t.name}</h3><p>${t.desc}</p>
      <div class="tp">${sar(t.rate)} <small>/ desk / month</small></div>
    </button>`).join('');
  document.querySelectorAll('.type-card').forEach(el =>
    el.addEventListener('click', () => { state.type = el.dataset.type; renderCalc(); }));
}

function renderRail(){
  $('#rail').innerHTML = SPACES.map(s => `
    <article class="space-card">
      <div class="ph"><img src="${s.img || TYPES[s.key].img}" alt="${s.name} at SkyTower" loading="lazy"></div>
      <div class="space-body">
        <p class="eyebrow">${s.tag}</p>
        <h3>${s.name}</h3><p>${s.desc}</p>
        <div class="space-foot">
          <div class="price"><strong>${s.price}</strong><span>${s.unit}</span></div>
          <button class="select-btn" data-action="${s.action}" data-key="${s.key}" data-addon="${s.addon||''}">
            ${s.action==='select' ? 'Calculate this' : s.action==='addon' ? 'Add hours' : 'See calculator'}
          </button>
        </div>
      </div>
    </article>`).join('');
  document.querySelectorAll('.select-btn').forEach(btn =>
    btn.addEventListener('click', () => {
      if (btn.dataset.action === 'select') {
        state.type = btn.dataset.key; renderCalc();
        $('#calculator').scrollIntoView({ behavior:'smooth' });
        toast(TYPES[state.type].name + ' selected in the calculator');
      } else if (btn.dataset.action === 'addon') {
        addToCart(btn.dataset.addon);
      } else {
        $('#calculator').scrollIntoView({ behavior:'smooth' });
      }
    }));
}

function renderAddons(){
  $('#addon-grid').innerHTML = Object.entries(ADDONS).map(([k,a]) => `
    <article class="addon-card reveal in">
      <div class="ph"><img src="${a.img}" alt="${a.name}" loading="lazy"></div>
      <div class="addon-body">
        <h3>${a.name}</h3><p>${a.desc}</p>
        <div class="space-foot">
          <div class="price"><strong>${sar(a.price)}</strong><span>${a.unit}</span></div>
          <button class="select-btn" data-add="${k}">Add</button>
        </div>
      </div>
    </article>`).join('');
  document.querySelectorAll('[data-add]').forEach(btn =>
    btn.addEventListener('click', () => addToCart(btn.dataset.add)));
}

function cartCount(){ return Object.values(state.cart).reduce((a,q) => a + q, 0); }

function renderCart(){
  const entries = Object.entries(state.cart).filter(([,q]) => q > 0);
  $('#cart-badge').textContent = cartCount();
  $('#drawer-empty').style.display = entries.length ? 'none' : 'block';
  $('#drawer-items').innerHTML = entries.map(([k,q]) => `
    <div class="drawer-item">
      <div><strong>${ADDONS[k].name}</strong>
        <small>${sar(ADDONS[k].price)} ${ADDONS[k].unit}</small>
        <div class="qty-ctl">
          <button data-dec="${k}" aria-label="Decrease">−</button><span>${q}</span>
          <button data-inc="${k}" aria-label="Increase">+</button>
        </div>
      </div>
      <strong>${sar(ADDONS[k].price * q)}</strong>
    </div>`).join('');
  $('#drawer-total').textContent = sar(calc().addonsTotal);
  document.querySelectorAll('[data-inc]').forEach(b =>
    b.addEventListener('click', () => { state.cart[b.dataset.inc]++; renderCart(); renderCalc(); }));
  document.querySelectorAll('[data-dec]').forEach(b =>
    b.addEventListener('click', () => {
      const k = b.dataset.dec;
      state.cart[k]--; if (state.cart[k] <= 0) delete state.cart[k];
      renderCart(); renderCalc();
    }));
}

function addToCart(key){
  state.cart[key] = (state.cart[key] || 0) + 1;
  renderCart(); renderCalc();
  toast(ADDONS[key].name + ' added to your enquiry');
}

let toastTimer;
function toast(msg){
  const t = $('#toast');
  t.textContent = msg; t.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove('show'), 2600);
}

function enquiry(){
  const c = calc();
  const lines = [
    'Hello SkyTower Offices, I would like to enquire about a workspace in Riyadh:',
    `• Space: ${c.t.name}`,
    `• Desks: ${state.desks}`,
    `• Term: ${state.months} month${state.months>1?'s':''}`,
    `• Monthly rent: ${sar(c.monthly)} (demo price)`,
    `• Total for term: ${sar(c.total)}`
  ];
  const entries = Object.entries(state.cart).filter(([,q]) => q > 0);
  if (entries.length) {
    lines.push('Add-ons:');
    entries.forEach(([k,q]) => lines.push(`• ${ADDONS[k].name} × ${q} = ${sar(ADDONS[k].price*q)}`));
    lines.push(`Add-ons total: ${sar(c.addonsTotal)}`);
  }
  lines.push('Name:', 'Preferred start date:');
  window.open('https://wa.me/' + WA + '?text=' + encodeURIComponent(lines.join('\n')), '_blank');
}

/* calculator controls */
$('#desk-minus').addEventListener('click', () => { state.desks = Math.max(1, state.desks - 1); renderCalc(); });
$('#desk-plus').addEventListener('click', () => { state.desks = Math.min(50, state.desks + 1); renderCalc(); });
$('#desk-slider').addEventListener('input', e => { state.desks = Number(e.target.value); renderCalc(); });
document.querySelectorAll('.term').forEach(el =>
  el.addEventListener('click', () => { state.months = Number(el.dataset.months); renderCalc(); }));
$('#enquire-btn').addEventListener('click', enquiry);
$('#enquire-btn-2').addEventListener('click', enquiry);
$('#drawer-wa').addEventListener('click', enquiry);

/* drawer */
const openDrawer = () => { $('#drawer').classList.add('open'); $('#drawer-overlay').classList.add('open'); };
const closeDrawer = () => { $('#drawer').classList.remove('open'); $('#drawer-overlay').classList.remove('open'); };
$('#cart-btn').addEventListener('click', openDrawer);
$('#drawer-close').addEventListener('click', closeDrawer);
$('#drawer-overlay').addEventListener('click', closeDrawer);

/* nav */
$('#burger').addEventListener('click', () => $('#nav-links').classList.toggle('open'));
document.querySelectorAll('#nav-links a').forEach(a =>
  a.addEventListener('click', () => $('#nav-links').classList.remove('open')));

/* rail drag + arrows */
const rail = $('#rail');
$('#rail-prev').addEventListener('click', () => rail.scrollBy({ left:-430, behavior:'smooth' }));
$('#rail-next').addEventListener('click', () => rail.scrollBy({ left: 430, behavior:'smooth' }));
let dragging = false, startX = 0, startScroll = 0;
rail.addEventListener('pointerdown', e => { dragging = true; startX = e.clientX; startScroll = rail.scrollLeft; rail.classList.add('dragging'); });
window.addEventListener('pointermove', e => { if (dragging) rail.scrollLeft = startScroll - (e.clientX - startX); });
window.addEventListener('pointerup', () => { dragging = false; rail.classList.remove('dragging'); });

/* pinned hero zoom + nav shrink */
const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
function onScroll(){
  $('#nav').classList.toggle('scrolled', window.scrollY > 40);
  if (reduced) return;
  const pin = $('.hero-pin');
  const total = pin.offsetHeight - window.innerHeight;
  const p = Math.min(1, Math.max(0, window.scrollY / total));
  $('#hero-img').style.transform = `scale(${1.02 + p * 0.28})`;
  $('#hero-text').style.opacity = 1 - p * 1.15;
  $('#hero-text').style.transform = `translateY(${-p * 90}px)`;
  $('#hero-meta').style.opacity = 1 - p * 1.6;
}
window.addEventListener('scroll', onScroll, { passive:true });

/* scroll reveal */
const io = new IntersectionObserver(es => es.forEach(e => {
  if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
}), { threshold:.12 });
document.querySelectorAll('.reveal').forEach(el => io.observe(el));

renderTypes();
renderRail();
renderAddons();
renderCalc();
renderCart();
onScroll();
