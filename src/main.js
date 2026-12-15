import './style.css';
import { supabase, isSupabaseConfigured } from './supabase.js';

const INSTAGRAM_URL = 'https://www.instagram.com/martian_keys/';
const DEMO_LINKS = [
  { id: 'demo-music', code: 'MUSIC', destination_url: 'https://www.instagram.com/martian_keys/', description: 'Visit Martian Keys on Instagram' },
  { id: 'demo-reels', code: 'REELS', destination_url: 'https://www.instagram.com/martian_keys/reels/', description: 'Watch the latest reels' },
  { id: 'demo-martian', code: 'MARTIAN', destination_url: 'https://www.instagram.com/martian_keys/', description: 'Return to the home planet' },
  { id: 'demo-777', code: '777', destination_url: 'https://www.instagram.com/martian_keys/', description: 'A little secret from Martian Keys' },
  { id: 'demo-2026', code: '2026', destination_url: 'https://www.instagram.com/martian_keys/', description: 'The 2026 project portal' }
];

const app = document.querySelector('#app');
let player = { x: 50, y: 57 };
let keys = {};
let links = [...DEMO_LINKS];
let editingId = null;
let currentUser = null;

const esc = (value = '') => String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const normCode = value => String(value || '').trim().toUpperCase();
const safeUrl = value => {
  try {
    const u = new URL(value);
    return ['http:', 'https:'].includes(u.protocol) ? u.href : null;
  } catch { return null; }
};

function gateIsPassed() {
  return sessionStorage.getItem('martian-follow-confirmed') === 'yes';
}

function renderGate() {
  app.innerHTML = `
    <main class="gate-screen">
      <div class="stars"></div>
      <div class="gate-card">
        <div class="planet-logo">MW</div>
        <p class="eyebrow">A FAN UNIVERSE BY MARTIAN KEYS</p>
        <h1>MARTIAN<br><span>WORLD</span></h1>
        <p class="gate-copy">A new world is waiting. Follow the creator and enter the portal.</p>
        <a class="primary-btn" href="${INSTAGRAM_URL}" target="_blank" rel="noopener noreferrer">FOLLOW @MARTIAN_KEYS ↗</a>
        <button class="secondary-btn" id="confirm-follow">I FOLLOWED — ENTER WORLD</button>
        <p class="fine-print">This is a self-confirmation step. The website cannot independently check your Instagram follow status.</p>
      </div>
      <div class="gate-bottom">ONE CREATOR · INFINITE DISCOVERIES</div>
    </main>`;
  document.querySelector('#confirm-follow').addEventListener('click', () => {
    sessionStorage.setItem('martian-follow-confirmed', 'yes');
    renderWorld();
  });
}

function renderWorld() {
  app.innerHTML = `
    <div class="app-shell">
      <header class="topbar">
        <a class="brand" href="#" id="home-link"><span class="brand-cube">M</span><span>MARTIAN <b>WORLD</b></span></a>
        <div class="top-actions">
          <span class="online-pill"><i></i> WORLD ONLINE</span>
          <button class="top-btn" id="admin-open">ADMIN</button>
          <a class="top-btn insta-btn" href="${INSTAGRAM_URL}" target="_blank" rel="noopener noreferrer">INSTAGRAM ↗</a>
        </div>
      </header>

      <main class="main-layout">
        <section class="world-panel">
          <div class="world-heading">
            <div><p class="eyebrow">WELCOME, EXPLORER</p><h1>Find your <span>next portal.</span></h1></div>
            <div class="coordinates">SECTOR 07<br><b>PLANET: MARTIAN</b></div>
          </div>
          <div class="world-scene" id="world-scene" aria-label="Interactive pixel-art world. Use arrow keys or WASD to move.">
            <div class="scene-sky"></div>
            <div class="moon"></div>
            <div class="mountain mountain-back"></div>
            <div class="mountain mountain-front"></div>
            <div class="floating-island island-one"><span></span></div>
            <div class="floating-island island-two"><span></span></div>
            <div class="pixel-cloud cloud-one"></div><div class="pixel-cloud cloud-two"></div>
            <div class="ground"></div>
            <div class="portal portal-left"><div class="portal-glow"></div><span>LINK GATE</span></div>
            <div class="portal portal-right"><div class="portal-glow"></div><span>SECRET ZONE</span></div>
            <div class="world-sign">MARTIAN<br>WORLD</div>
            <div class="player" id="player"><div class="player-head"></div><div class="player-body"></div><div class="player-feet"></div></div>
            <div class="scene-hint">MOVE: WASD / ARROWS <span>•</span> EXPLORE</div>
          </div>
          <div class="world-controls"><span><kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd> OR ARROW KEYS TO MOVE</span><span>YOUR ADVENTURE STARTS HERE</span></div>
        </section>

        <aside class="browser-panel">
          <div class="browser-title"><div class="browser-icon">⌕</div><div><p class="eyebrow">MARTIAN SEARCH</p><h2>World Browser</h2></div></div>
          <p class="browser-description">Type a secret word or number to discover its destination.</p>
          <form id="search-form" class="search-form">
            <input id="world-search" autocomplete="off" placeholder="Enter code... e.g. MUSIC" maxlength="40" aria-label="Search word or number">
            <button aria-label="Search">↗</button>
          </form>
          <div class="search-examples"><span>TRY:</span><button data-code="MUSIC">MUSIC</button><button data-code="REELS">REELS</button><button data-code="777">777</button></div>
          <div id="search-result" class="search-result"><div class="result-orb">?</div><b>NO PORTAL SELECTED</b><p>Your destination will appear here.</p></div>
          <div class="browser-footer"><span class="status-dot"></span> ${isSupabaseConfigured ? 'CONNECTED TO WORLD DATABASE' : 'DEMO MODE — DATABASE NOT CONNECTED'}</div>
        </aside>
      </main>

      <section class="discover-section">
        <div><p class="eyebrow">EXPLORE THE UNIVERSE</p><h2>Available destinations</h2></div>
        <div class="destination-grid" id="destination-grid"></div>
      </section>
      <footer class="footer"><span>© ${new Date().getFullYear()} MARTIAN WORLD</span><span>CREATED FOR <a href="${INSTAGRAM_URL}" target="_blank" rel="noopener noreferrer">@MARTIAN_KEYS</a></span></footer>
    </div>
    <div id="admin-modal" class="modal hidden"></div>
  `;
  document.querySelector('#home-link').addEventListener('click', e => { e.preventDefault(); player = {x:50,y:57}; updatePlayer(); });
  document.querySelector('#search-form').addEventListener('submit', e => { e.preventDefault(); searchCode(document.querySelector('#world-search').value); });
  document.querySelectorAll('[data-code]').forEach(btn => btn.addEventListener('click', () => {
    document.querySelector('#world-search').value = btn.dataset.code;
    searchCode(btn.dataset.code);
  }));
  document.querySelector('#admin-open').addEventListener('click', openAdmin);
  document.querySelector('#world-scene').addEventListener('click', e => {
    const rect = e.currentTarget.getBoundingClientRect();
    player.x = Math.max(8, Math.min(92, ((e.clientX - rect.left) / rect.width) * 100));
    player.y = Math.max(38, Math.min(76, ((e.clientY - rect.top) / rect.height) * 100));
    updatePlayer();
  });
  updatePlayer();
  renderDestinations();
  loadLinks();
}

function updatePlayer() {
  const el = document.querySelector('#player');
  if (el) { el.style.left = `${player.x}%`; el.style.top = `${player.y}%`; }
}

function renderDestinations() {
  const grid = document.querySelector('#destination-grid');
  if (!grid) return;
  const visible = links.filter(link => link.is_active !== false).slice(0, 8);
  grid.innerHTML = visible.length ? visible.map((link, i) => `
    <button class="destination-card" data-destination="${esc(link.code)}">
      <span class="destination-number">0${i + 1}</span><span class="destination-glyph">${['✦','◈','▣','✧'][i % 4]}</span>
      <b>${esc(normCode(link.code))}</b><small>${esc(link.description || 'Discover this destination')}</small><span class="card-arrow">↗</span>
    </button>`).join('') : '<p class="empty-state">No active destinations yet.</p>';
  grid.querySelectorAll('[data-destination]').forEach(btn => btn.addEventListener('click', () => {
    document.querySelector('#world-search').value = btn.dataset.destination;
    searchCode(btn.dataset.destination);
    window.scrollTo({top: 0, behavior: 'smooth'});
  }));
}

async function loadLinks() {
  if (!isSupabaseConfigured) return;
  const { data, error } = await supabase.from('martian_links').select('id,code,destination_url,description,is_active').eq('is_active', true).order('created_at', {ascending: false});
  if (!error && data) {
    links = data;
    renderDestinations();
  }
}

function searchCode(raw) {
  const code = normCode(raw);
  const result = document.querySelector('#search-result');
  if (!code) {
    result.innerHTML = '<div class="result-orb">?</div><b>ENTER A CODE</b><p>Type a word or number to search.</p>';
    return;
  }
  const match = links.find(link => normCode(link.code) === code && link.is_active !== false);
  if (!match) {
    result.innerHTML = `<div class="result-orb">×</div><b>PORTAL NOT FOUND</b><p>No destination matches “${esc(code)}”. Try another code.</p>`;
    return;
  }
  const destination = safeUrl(match.destination_url);
  if (!destination) {
    result.innerHTML = '<div class="result-orb">!</div><b>INVALID DESTINATION</b><p>This portal has an invalid URL. Contact the world admin.</p>';
    return;
  }
  result.innerHTML = `<div class="result-orb success-orb">↗</div><b>PORTAL DISCOVERED</b><p>${esc(match.description || 'Your destination is ready.')}</p><a class="open-portal" href="${esc(destination)}" target="_blank" rel="noopener noreferrer">OPEN DESTINATION ↗</a>`;
}

async function openAdmin() {
  const modal = document.querySelector('#admin-modal');
  modal.classList.remove('hidden');
  const { data } = isSupabaseConfigured ? await supabase.auth.getSession() : { data: { session: null } };
  currentUser = data?.session?.user || null;
  renderAdmin();
}

function renderAdmin(message = '') {
  const modal = document.querySelector('#admin-modal');
  if (!isSupabaseConfigured) {
    modal.innerHTML = `<div class="admin-card"><button class="modal-close" id="admin-close">×</button><p class="eyebrow">WORLD CONTROL</p><h2>Admin dashboard</h2><p class="admin-note">Connect Supabase to enable secure admin login and shared link management. Demo codes are currently built into the website.</p><button class="primary-btn full-btn" id="close-admin-info">GOT IT</button></div>`;
    document.querySelector('#admin-close').onclick = closeAdmin;
    document.querySelector('#close-admin-info').onclick = closeAdmin;
    return;
  }
  if (!currentUser) {
    modal.innerHTML = `<div class="admin-card"><button class="modal-close" id="admin-close">×</button><p class="eyebrow">RESTRICTED AREA</p><h2>Admin login</h2><p class="admin-note">Sign in with the admin account created in your Supabase project.</p>
      <form id="login-form" class="admin-form"><label>Email<input name="email" type="email" required placeholder="admin@example.com"></label><label>Password<input name="password" type="password" required placeholder="Password"></label><button class="primary-btn full-btn">SIGN IN</button></form><p class="form-message">${esc(message)}</p></div>`;
    document.querySelector('#admin-close').onclick = closeAdmin;
    document.querySelector('#login-form').onsubmit = async e => {
      e.preventDefault();
      const form = new FormData(e.currentTarget);
      const { data, error } = await supabase.auth.signInWithPassword({email: form.get('email'), password: form.get('password')});
      if (error) return renderAdmin(error.message);
      currentUser = data.user;
      renderAdmin();
    };
    return;
  }
  modal.innerHTML = `<div class="admin-card admin-wide"><button class="modal-close" id="admin-close">×</button><div class="admin-heading"><div><p class="eyebrow">WORLD CONTROL</p><h2>Portal manager</h2><p class="admin-note">${esc(currentUser.email)}</p></div><button class="top-btn" id="logout-btn">LOG OUT</button></div>
    <form id="link-form" class="admin-form link-editor">
      <label>Search code<input name="code" required maxlength="40" placeholder="e.g. MUSIC"></label>
      <label>Destination URL<input name="url" type="url" required placeholder="https://..."></label>
      <label>Description<input name="description" maxlength="100" placeholder="What will fans discover?"></label>
      <label class="checkbox-label"><input name="active" type="checkbox" checked> Active portal</label>
      <div class="editor-actions"><button class="primary-btn" id="save-link">SAVE PORTAL</button><button type="button" class="secondary-btn hidden" id="cancel-edit">CANCEL EDIT</button></div>
    </form>
    <p class="form-message">${esc(message)}</p><div class="admin-list" id="admin-list"><p>Loading portals...</p></div>
  </div>`;
  document.querySelector('#admin-close').onclick = closeAdmin;
  document.querySelector('#logout-btn').onclick = async () => { await supabase.auth.signOut(); currentUser = null; renderAdmin(); };
  document.querySelector('#link-form').onsubmit = saveLink;
  document.querySelector('#cancel-edit').onclick = resetEditor;
  loadAdminLinks();
}

async function loadAdminLinks() {
  const list = document.querySelector('#admin-list');
  if (!list) return;
  const { data, error } = await supabase.from('martian_links').select('*').order('created_at', {ascending: false});
  if (error) { list.innerHTML = `<p class="form-message">${esc(error.message)}</p>`; return; }
  links = data || [];
  list.innerHTML = links.length ? links.map(link => `<div class="admin-row"><div><b>${esc(normCode(link.code))}</b><small>${esc(link.destination_url)}</small><em>${link.is_active ? 'ACTIVE' : 'HIDDEN'}</em></div><div class="row-actions"><button data-edit="${link.id}">EDIT</button><button data-delete="${link.id}" class="delete-btn">DELETE</button></div></div>`).join('') : '<p class="admin-note">No portals yet. Add your first one above.</p>';
  list.querySelectorAll('[data-edit]').forEach(btn => btn.onclick = () => editLink(btn.dataset.edit));
  list.querySelectorAll('[data-delete]').forEach(btn => btn.onclick = () => deleteLink(btn.dataset.delete));
  renderDestinations();
}

async function saveLink(e) {
  e.preventDefault();
  const form = new FormData(e.currentTarget);
  const code = normCode(form.get('code'));
  const url = safeUrl(form.get('url'));
  if (!/^[A-Z0-9_-]{1,40}$/.test(code)) return renderAdmin('Use letters, numbers, hyphens or underscores for the code.');
  if (!url) return renderAdmin('Enter a valid http or https destination URL.');
  const payload = {code, destination_url: url, description: String(form.get('description') || '').trim(), is_active: form.get('active') === 'on', created_by: currentUser.id};
  const query = editingId
    ? supabase.from('martian_links').update(payload).eq('id', editingId)
    : supabase.from('martian_links').insert(payload);
  const { error } = await query;
  if (error) return renderAdmin(error.message);
  editingId = null;
  await loadAdminLinks();
  resetEditor();
  const msg = document.querySelector('.form-message');
  if (msg) msg.textContent = 'Portal saved successfully.';
}

function editLink(id) {
  const item = links.find(link => link.id === id);
  if (!item) return;
  editingId = id;
  const form = document.querySelector('#link-form');
  form.elements.code.value = item.code;
  form.elements.url.value = item.destination_url;
  form.elements.description.value = item.description || '';
  form.elements.active.checked = item.is_active;
  document.querySelector('#save-link').textContent = 'UPDATE PORTAL';
  document.querySelector('#cancel-edit').classList.remove('hidden');
  form.scrollIntoView({behavior: 'smooth', block: 'center'});
}

async function deleteLink(id) {
  if (!confirm('Delete this portal permanently?')) return;
  const { error } = await supabase.from('martian_links').delete().eq('id', id);
  if (error) return renderAdmin(error.message);
  await loadAdminLinks();
}

function resetEditor() {
  editingId = null;
  const form = document.querySelector('#link-form');
  if (form) form.reset();
  const save = document.querySelector('#save-link');
  if (save) save.textContent = 'SAVE PORTAL';
  document.querySelector('#cancel-edit')?.classList.add('hidden');
}

function closeAdmin() {
  document.querySelector('#admin-modal')?.classList.add('hidden');
}

window.addEventListener('keydown', e => {
  if (e.key === 'Escape') closeAdmin();
  if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
  const k = e.key.toLowerCase();
  const step = 2.3;
  if (['arrowup','w'].includes(k)) { player.y = Math.max(38, player.y - step); e.preventDefault(); }
  else if (['arrowdown','s'].includes(k)) { player.y = Math.min(76, player.y + step); e.preventDefault(); }
  else if (['arrowleft','a'].includes(k)) { player.x = Math.max(8, player.x - step); e.preventDefault(); }
  else if (['arrowright','d'].includes(k)) { player.x = Math.min(92, player.x + step); e.preventDefault(); }
  updatePlayer();
});

if (gateIsPassed()) renderWorld(); else renderGate();
