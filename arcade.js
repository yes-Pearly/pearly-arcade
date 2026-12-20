'use strict';
const byId = id => document.getElementById(id);
const search = byId('search'), grid = byId('cards'), folder = byId('folder');
const games = new Map();
let visibleGames = [], category = 'Tout', favorites = new Set(), featureIndex = 0;
const normalized = str => str.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const playURL = game => 'play.html?game=' + encodeURIComponent(game.id) + '&v=23';

function node(tag, name, text) {
  const item = document.createElement(tag);
  if (name) item.className = name;
  if (text) item.textContent = text;
  return item;
}

function cover(game) {
  const frame = node('div', 'photo');
  const img = new Image();
  img.src = game.thumb;
  img.alt = '';
  img.loading = grid.childElementCount < 4 ? 'eager' : 'lazy';
  img.decoding = 'async';
  img.style.objectPosition = game.thumbPosition || '50% 50%';
  if (game.thumbFit === 'cover') img.style.objectFit = 'cover';
  else frame.style.setProperty('--shot', 'url("' + encodeURI(game.thumb) + '")');
  frame.append(img);
  return frame;
}

function showFolder(game) {
  const choices = byId('folder-grid');
  byId('folder-title').textContent = game.folder.title;
  choices.replaceChildren();
  for (const mode of game.folder.modes) {
    const child = games.get(mode.id);
    if (!child) continue;
    const link = node('a','folder-mode');
    link.href = playURL(child);
    link.append(cover(child), node('strong','',mode.label),
      node('span','',mode.words + (mode.words > 1 ? ' mots' : ' mot') + ' · ' + mode.attempts + ' essais'));
    choices.append(link);
  }
  folder.showModal();
}
folder.addEventListener('close', () => {
  const url = new URL(location.href);
  if (url.searchParams.has('collection')) {
    url.searchParams.delete('collection');
    history.replaceState(null, '', url);
  }
});
folder.addEventListener('click', event => {
  if (event.target !== folder) return;
  const r = folder.getBoundingClientRect();
  if (event.clientX < r.left || event.clientX > r.right || event.clientY < r.top || event.clientY > r.bottom) folder.close();
});

function attach(link, game) {
  link.href = game.folder ? './?collection=' + encodeURIComponent(game.id) : playURL(game);
  if (!game.folder) return;
  link.setAttribute('aria-haspopup','dialog');
  link.addEventListener('click', event => {
    if (event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    showFolder(game);
  });
}

const highlights = [
  ['fruit-drop','fruit','Fruit Drop','Fais fusionner les fruits pour obtenir la plus grosse pastèque.','Bêta'],
  ['wordle','words','Wordle','Un mot ou huit à la fois ? Joue en français ou en anglais.','4 modes'],
  ['2048','tiles','2048','Glisse les tuiles, double les nombres et vise 2048.','Classique']
];
function highlight(offset) {
  featureIndex = (featureIndex + offset + highlights.length) % highlights.length;
  const [id,art,title,summary,detail] = highlights[featureIndex];
  const game = games.get(id);
  const slot = byId('feature');
  const link = node('a', 'hero-link');
  link.id = 'featured';
  attach(link,game);
  const copy = node('div','hero-copy');
  copy.append(node('p','eyebrow','À la une  ·  ' + detail),node('h2','',title),node('p','summary',summary),
    node('span','play',game.folder ? 'Choisir le mode' : 'Jouer'));
  const picture = new Image();
  picture.alt = '';
  picture.src = 'assets/studio/' + art + '.svg';
  link.append(copy,picture);
  slot.parentElement.dataset.art = art;
  slot.replaceChildren(link);

  slot.parentElement.hidden = false;
}


function favoriteControl(game) {
  const button = node('button','favorite');
  button.innerHTML = '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="M20.7 4.9a5.4 5.4 0 0 0-7.6 0L12 6l-1.1-1.1a5.4 5.4 0 0 0-7.6 7.6l8.7 8.6 8.7-8.6a5.4 5.4 0 0 0 0-7.6Z"/></svg>';
  function sync() {
    const active = favorites.has(game.id);
    button.setAttribute('aria-pressed',String(active));
    button.setAttribute('aria-label',(active ? 'Retirer des favoris · ' : 'Ajouter aux favoris · ') + game.title);
  }
  sync();
  button.onclick = () => {
    const index = [...grid.querySelectorAll('.favorite')].indexOf(button);
    if (favorites.has(game.id)) favorites.delete(game.id);
    else favorites.add(game.id);
    try { localStorage.setItem('pearly-favorites', JSON.stringify([...favorites])); } catch {}
    sync();
    if (category === 'Mes favoris') {
      render();
      const others = grid.querySelectorAll('.favorite');
      (others[Math.min(index,others.length-1)] || byId('reset')).focus();
    }
  };
  return button;
}

function render() {
  const q = normalized(search.value.trim());
  const selected = visibleGames.filter(g => (category==='Tout' || category===g.tag ||
    (category==='Mes favoris' && favorites.has(g.id))) && g.keywords.includes(q));
  byId('catalogue-title').textContent = category==='Tout' ? 'Tous les jeux' : category;
  const count = selected.length + (selected.length===1 ? ' jeu' : ' jeux');
  byId('result-count').textContent = count;
  grid.replaceChildren();
  for (const game of selected) {
    const card = node('article','game-card');
    const link = node('a','card-link');
    attach(link,game);
    const flags = game.beta ? 'Bêta' : game.folder ? game.folder.modes.length + ' modes' :
      game.external ? 'Hébergé ailleurs' : game.adaptation ? 'Adaptation amateur' : '';
    const photo = cover(game);
    if (flags) photo.append(node('span','flag',flags));
    link.append(photo, node('h3','',game.title.replace(/ · Bêta$/,'')),node('p','',game.desc));
    card.append(link,favoriteControl(game));
    grid.append(card);
  }
  byId('empty').hidden = !!selected.length;
  const fav = category==='Mes favoris' && !favorites.size;
  byId('empty-title').textContent = fav ? 'Aucun favori pour le moment' : 'Aucun jeu trouvé';
  byId('empty-desc').textContent = fav ? 'Touche le cœur d’un jeu pour le retrouver ici.' : 'Essaie un autre nom ou choisis une autre catégorie.';
}

function select(value) {
  category = value;
  for (const filter of byId('filters').children)
    filter.setAttribute('aria-pressed',String(filter.dataset.category===value));
  render();
}

async function start() {
  const response = await fetch('games.json?v=22');
  if (!response.ok) throw Error('games');
  for (const game of await response.json()) games.set(game.id,game);
  visibleGames = [...games.values()].filter(g=>!g.parent).map(g=>({
    ...g, title:g.folder?.title || g.title, desc:g.folder?.desc || g.desc,
    keywords:normalized([g.title,g.tag,g.desc,g.folder?.desc,...(g.folder?.modes.map(m=>m.label)||[])].join(' '))
  }));
  // Alternate genres on the first shelf and keep the original ordering elsewhere.
  const picks = ['wordle','polytrack','mini-golf','fruit-drop'];
  const rank = game => picks.includes(game.id) ? picks.indexOf(game.id) : picks.length;
  visibleGames.sort((a,b)=>rank(a)-rank(b));
  try {
    const saved = JSON.parse(localStorage.getItem('pearly-favorites')||'[]');
    if (Array.isArray(saved)) favorites = new Set(saved.map(id=>games.get(id)?.parent || id));
    const last = games.get(localStorage.getItem('pearly-last'));
    const game = visibleGames.find(g=>g.id===(last?.parent || last?.id));
    if (game) {
      const link = byId('resume');
      attach(link,game);
      link.append(node('span','','Dernière partie'),node('strong','',game.title),node('b','','Reprendre'));
      link.hidden = false;
    }
  } catch {}
  for (const value of ['Tout','Mes favoris',...new Set(visibleGames.map(g=>g.tag))]) {
    const button = node('button','filter',value);
    button.dataset.category=value;
    button.onclick = () => select(value);
    byId('filters').append(button);
  }
  search.oninput = render;
  byId('reset').onclick = () => {search.value = ''; select('Tout');byId('filters').scrollLeft=0;search.focus()};
  select('Tout');
  pearlCarousel(document.querySelector('.showcase'),highlights.map(item=>item[2]),(idx,playing)=>{
    byId('feature').setAttribute('aria-live',playing?'off':'polite');
    highlight(idx-featureIndex);
  });
  const collection = games.get(new URLSearchParams(location.search).get('collection'));
  if (collection?.folder) showFolder(collection);
}
start().catch(()=>{
  byId('result-count').textContent = 'Le catalogue n’a pas pu être chargé.';
  byId('result-count').classList.add('error');
  const reload = node('button','','Réessayer');
  reload.onclick = () => location.reload();
  grid.replaceChildren(reload);
});
