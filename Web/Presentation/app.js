(() => {
  const button = document.querySelector('#installApp');
  const status = document.querySelector('#offlineState');
  const standalone = matchMedia('(display-mode: standalone)').matches || navigator.standalone;
  let promptEvent;
  button.hidden = standalone;
  window.addEventListener('beforeinstallprompt', e => {
    e.preventDefault();
    promptEvent = e;
    if (!standalone) button.hidden = false;
  });
  window.addEventListener('appinstalled', () => {
    button.hidden = true;
    promptEvent = null;
    if (light.open) light.close();
  });
  button.addEventListener('click', async () => {
    if (promptEvent) {
      const request = promptEvent;
      promptEvent = null;
      await request.prompt();
      return;
    }
    modal('Pasang SoH Baterai', '<p>Pastikan tulisan “Siap offline” muncul di halaman awal.</p><p><b>Chrome atau Edge</b> — Pilih ikon instalasi di bilah alamat atau cari opsi instal aplikasi di menu browser.</p><p><b>Safari di iPhone atau iPad</b> — Buka menu Bagikan, lalu pilih Tambahkan ke Layar Utama.</p><p>Jika opsi instalasi belum muncul, buka tautan di browser utama. Setelah terpasang, buka kembali aplikasi dari ikonnya untuk menguji mode offline.</p>');
  });
  if (!('serviceWorker' in navigator) || !window.isSecureContext) {
    status.textContent = 'Buka melalui localhost atau HTTPS';
    return;
  }
  navigator.serviceWorker.register('./sw.js').then(async () => {
    const reg = await navigator.serviceWorker.ready;
    const keys = await caches.keys();
    const saved = keys.find(key => key.startsWith('battery-soh:' + reg.scope + ':'));
    if (!saved || !(await (await caches.open(saved)).match(reg.scope))) throw Error('Cache unavailable');
    status.textContent = '✓ Siap offline';
  }).catch(() => {status.textContent = 'Belum tersimpan offline · Muat ulang';});
})();
