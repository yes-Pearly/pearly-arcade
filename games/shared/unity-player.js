/* Local Unity bootstrap: finish loading before the arcade can pause the engine. */
(() => {
  'use strict';
  const kind = document.currentScript.dataset.kind;
  const loading = document.getElementById('game-loading');
  const bar = document.getElementById('game-progress');
  const status = document.getElementById('progress');
  const retry = document.getElementById('game-retry');
  const urls = [];
  let ready = false, failed = false, latest = 0;
  function progress(value, message) {
    if (failed || ready) return;
    latest = Math.max(latest, Math.min(99, value));
    bar.value = latest;
    status.textContent = message;
    window.PearlyGame?.progress(latest, message);
  }
  function fail(message) {
    if (failed) return;
    failed = true;
    loading.hidden = false;
    status.textContent = message || 'Le jeu n’a pas pu démarrer. Réessaie le chargement.';
    retry.hidden = false;
    window.PearlyGame?.fail(status.textContent);
  }
  window.PearlyUnity = { fail };
  retry.onclick = () => location.reload();
  window.addEventListener('error', event => {
    if (!ready && event.error) fail('Le moteur du jeu a rencontré une erreur au démarrage. Réessaie le chargement.');
  });
  window.addEventListener('unhandledrejection', () => {
    if (!ready) fail('Le chargement du jeu a échoué. Vérifie la connexion puis réessaie.');
  });
  function finish() {
    if (failed || ready) return;
    ready = true;
    bar.value = 100;
    loading.hidden = true;
    window.PearlyGame?.ready();
  }
  async function json(path) {
    const response = await fetch(path);
    if (!response.ok) throw new Error('HTTP ' + response.status + ': ' + path);
    return response.json();
  }
  // The original Subway bridge completes ad requests immediately without ads.
  window.initPokiBridge = name => {
    window.pokiBridge = name;
    setTimeout(() => window.unityGame?.SendMessage(name, 'ready'), 0);
  };
  window.commercialBreak = () => Promise.resolve().then(() => {
    if (window.pokiBridge) window.unityGame?.SendMessage(window.pokiBridge, 'commercialBreakCompleted');
  });
  window.rewardedBreak = () => {
    if (window.pokiBridge) window.unityGame?.SendMessage(window.pokiBridge, 'rewardedBreakCompleted', 'false');
  };
  async function start() {
    const [manifest, config] = await Promise.all([json('assets.json'), json('build.json')]);
    const total = Object.values(manifest).reduce((sum, asset) => sum + asset.bytes, 0);
    let downloaded = 0, cursor = 0;
    const results = new Map();
    const jobs = [];
    for (const [key, asset] of Object.entries(manifest)) {
      results.set(key, new Array(asset.parts.length));
      asset.parts.forEach((path, index) => jobs.push({ key, path, index }));
    }
    async function worker() {
      while (cursor < jobs.length && !failed) {
        const job = jobs[cursor++];
        const response = await fetch(job.path);
        if (!response.ok) throw new Error('HTTP ' + response.status + ': ' + job.path);
        const buffer = await response.arrayBuffer();
        results.get(job.key)[job.index] = buffer;
        downloaded += buffer.byteLength;
        const percent = Math.floor(downloaded / total * 70);
        progress(percent, 'Chargement des fichiers : ' + Math.floor(downloaded / total * 100) + ' %');
      }
    }
    await Promise.all([worker(), worker()]);
    if (failed) return;
    const module = {devicePixelRatio: Math.min(window.devicePixelRatio || 1, 1.5)};
    for (const [key, asset] of Object.entries(manifest)) {
      const buffers = results.get(key);
      if (buffers.reduce((sum, buffer) => sum + buffer.byteLength, 0) !== asset.bytes) throw new Error('Incomplete asset: ' + key);
      const type = /CodeUrl|FrameworkUrl/.test(key) && !/wasmCodeUrl/.test(key) ? 'application/javascript' : 'application/octet-stream';
      // Unity 2019 detects its packed WASM download by the .unityweb suffix.
      const url = URL.createObjectURL(new Blob(buffers, { type })) + '#game.unityweb';
      urls.push(url);
      module[key] = url;
      buffers.length = 0;
    }
    results.clear();
    progress(72, 'Démarrage du moteur du jeu…');
    await new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = 'unity-loader.js?v=15.2';
      script.onload = resolve;
      script.onerror = reject;
      document.head.appendChild(script);
    });
    if (failed) return;
    module.resolveBuildUrl = url => /^(blob:|https?:|data:)/.test(url) ? url : new URL(url, location.href).href;
    module.locateFile = file => /\.wasm(?:$|\?)/.test(file) || file === 'build.wasm' ? module.wasmCodeUrl : module.resolveBuildUrl(file);
    module.onAbort = () => fail('Le moteur du jeu s’est arrêté. Ferme les autres jeux puis réessaie.');
    if (kind === 'wasm' && typeof WebAssembly !== 'object') throw new Error('WebAssembly unavailable');
    window.unityGame = UnityLoader.instantiate('gameContainer', 'build.json', {
      Module: module,
      compatibilityCheck(instance, supported, unsupported) {
        if (UnityLoader.SystemInfo.hasWebGL) supported();
        else { fail('WebGL est indisponible sur cet appareil.'); unsupported?.(); }
      },
      onProgress(instance, value) {
        if (value >= 1) finish();
        else progress(72 + Math.max(0, value) * 27, 'Démarrage du moteur : ' + Math.round(value * 100) + ' %');
      },
      onsuccess: finish,
      onerror: () => fail('Le moteur du jeu n’a pas pu démarrer. Réessaie le chargement.')
    });
    window.unityGame.Module.canvas.addEventListener('webglcontextlost', () => fail('L’affichage du jeu s’est interrompu. Réessaie le chargement.'));
  }
  start().catch(error => {
    console.error('Pearly Unity loading:', error);
    fail('Impossible de charger tous les fichiers du jeu. Vérifie la connexion puis réessaie.');
  });
  window.addEventListener('pagehide', event => {
    if (!event.persisted) urls.forEach(url => URL.revokeObjectURL(url.split('#')[0]));
  });
})();
