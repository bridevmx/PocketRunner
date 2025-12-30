const browserSync = require('browser-sync').create();
const chokidar = require('chokidar');
const debounce = require('lodash.debounce');

browserSync.init({
  proxy: 'http://127.0.0.1:8090',
  notify: false,
  open: false,
  reloadDelay: 1000,  // Más delay para servidor restarts
  reloadOnRestart: true,
  ghostMode: {
    clicks: true,
    forms: true,
    scroll: true
  }
});

// Debounce para evitar múltiples triggers
const debouncedReload = debounce(() => {
  console.log('🔄 Reloading browser...');
  browserSync.reload();
}, 800);

const debouncedStream = debounce(() => {
  console.log('💨 Streaming CSS...');
  browserSync.stream();
}, 200);

// Ignora cambios durante 3s después de restart (pocketbase-watcher)
let ignoreUntil = 0;
const isIgnored = () => Date.now() < ignoreUntil;

chokidar.watch('pb_hooks/pages/**/*.css', { ignoreInitial: true })
  .on('change', (path) => {
    if (isIgnored()) return;
    console.log('📄 CSS changed:', path);
    debouncedStream();
  });

chokidar.watch(['pb_hooks/pages/**/*.html', 'pb_hooks/**/*.js', 'pb_hooks/**/*.ejs'], { ignoreInitial: true })
  .on('change', (path) => {
    if (isIgnored()) return;
    console.log('🔧 File changed:', path);
    debouncedReload();
  });

// Detecta pocketbase restarts y pausa watchers
chokidar.watch('pb_data/data.db', { ignoreInitial: true })
  .on('change', () => {
    console.log('🔄 PocketBase restarting... pausing watchers');
    ignoreUntil = Date.now() + 3000;  // Ignora 3s
    setTimeout(() => {
      console.log('✅ Watchers resumed');
      browserSync.reload();  // Reload final después del restart
    }, 2500);
  });
