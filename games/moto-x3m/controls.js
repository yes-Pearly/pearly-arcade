/* Keep the arcade's large pedals out of the original level-selection menus. */
(() => {
  function update() {
    const pad = document.querySelector('.pearly-pad');
    if (!pad) return;
    const inRace = window.Phaser?.GAMES?.some(game => game?.state?.current === 'gameplay');
    pad.style.display = inRace ? '' : 'none';
  }
  update();
  setInterval(update, 150);
})();
