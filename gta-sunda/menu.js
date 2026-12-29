const q = id => document.getElementById(id);

window.platform = null;
window.inMainMenu = true;
window.escOpen = false;

const menuItems = [...document.querySelectorAll('.gta-item')];
menuItems.forEach(el => {
  el.addEventListener('pointerenter', () => {
    menuItems.forEach(x => x.classList.remove('active'));
    el.classList.add('active');
  });
});

// Pilih Mode PC / Mobile
q('pickPC').onclick = () => {
  window.platform = 'pc';
  document.body.classList.add('mode-pc');
  q('platform-pick').style.display = 'none';
};

q('pickMobile').onclick = () => {
  window.platform = 'mobile';
  document.body.classList.remove('mode-pc');
  q('platform-pick').style.display = 'none';
};

// Tombol Main Menu
q('btnStart').onclick = () => {
  if (typeof audioOn === 'function') audioOn();
  window.inMainMenu = false;
  q('gta-menu').style.display = 'none';
  if (typeof intro === 'function') intro(0);
};

q('btnOpt').onclick = () => {
  q('optSnd').textContent = 'Suara: ' + (typeof mute !== 'undefined' && mute ? 'Pareum' : 'Hurung');
  q('gta-opt').style.display = 'flex';
};

q('optSnd').onclick = () => {
  q('bSnd').click();
  q('optSnd').textContent = 'Suara: ' + (typeof mute !== 'undefined' && mute ? 'Pareum' : 'Hurung');
};

q('optClose').onclick = () => {
  q('gta-opt').style.display = 'none';
};

q('btnQuit').onclick = () => {
  if (typeof say === 'function') say('Hatur nuhun geus ulin ka Bandung!');
  setTimeout(() => { window.close(); }, 600);
};

// Menu Jeda (ESC) khusus mode PC
function showEscPanel(text) {
  const p = q('esc-panel');
  if (p.style.display === 'block' && p.textContent === text) {
    p.style.display = 'none';
    return;
  }
  p.textContent = text;
  p.style.display = 'block';
}

function toggleEscMenu() {
  window.escOpen = !window.escOpen;
  q('esc-menu').style.display = window.escOpen ? 'flex' : 'none';
  q('esc-panel').style.display = 'none';
  if (window.escOpen && typeof keys === 'object') {
    for (const k in keys) keys[k] = 0;
  }
}

addEventListener('keydown', e => {
  if (e.code === 'Escape' && window.platform === 'pc' && !window.inMainMenu) {
    e.preventDefault();
    toggleEscMenu();
  }
});

q('escResume').onclick = () => {
  if (window.escOpen) toggleEscMenu();
};

q('escSetting').onclick = () => {
  const infoKontrolPC =
    'PANGATURAN & KONTROL PC\n' +
    '• W A S D : Leumpang / Nyetir maju-mundur-belok\n' +
    '• Shift Kénca : Lumpat tarik (Sprint)\n' +
    '• Spasi : Luncat / Nangtung\n' +
    '• C : Cingogo\n' +
    '• E : Aksi (balanja, naék/turun, nyapa, jsb.)\n' +
    '• V : Ganti jarak kaméra\n' +
    '• M : Buka / tutup peta\n' +
    '• Drag Mouse / Scroll : Putar kaméra / Zoom\n' +
    '• ESC : Buka / tutup ménu reureuh\n\n' +
    'Status sora ayeuna: ' + (typeof mute !== 'undefined' && mute ? 'Pareum' : 'Hurung');
  showEscPanel(infoKontrolPC);
};

q('escQuit').onclick = () => {
  window.escOpen = false;
  window.inMainMenu = true;
  q('esc-menu').style.display = 'none';
  q('esc-panel').style.display = 'none';
  q('gta-menu').style.display = 'flex';
  if (typeof say === 'function') say('Geus balik ka Ménu Utama');
};