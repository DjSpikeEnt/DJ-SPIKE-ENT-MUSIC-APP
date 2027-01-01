// DJ SPIKE ENT MUSIC APP — FOLDER LIBRARY + EXPANDED PLAYER
// Keeps the existing Cloudflare music Worker, R2 URLs, favorites and like storage.

const nav = document.getElementById('nav');
const menuButton = document.getElementById('menuButton');

if (menuButton && nav) {
  menuButton.addEventListener('click', () => nav.classList.toggle('open'));
  nav.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => nav.classList.remove('open'));
  });
}

const year = document.getElementById('year');
if (year) year.textContent = new Date().getFullYear();

const audio = document.getElementById('audio');
const playButton = document.getElementById('playButton');
const status = document.getElementById('trackStatus');
const message = document.getElementById('playerMessage');
const musicGrid = document.getElementById('musicGrid');
const trackTitle = document.getElementById('trackTitle');
const playerVinyl = document.getElementById('playerVinyl');
const nextButton = document.getElementById('nextButton');
const prevButton = document.getElementById('prevButton');
const shuffleButton = document.getElementById('shuffleButton');

const API_BASE = 'https://djspikeent-media-api.djdanyspike.workers.dev';

const MUSIC_LIBRARIES = [
  { name: 'BACHATA', key: 'BACHATA', api: '/list/bachata', icon: '♫', emptyText: 'Upload Bachata tracks to music/Dalvin La Melodia Pack/' },
  { name: 'BAD BUNNY', subtitle: 'DEBÍ TIRAR MÁS FOTOS', key: 'BAD_BUNNY_DTMF', api: '/list/bad-bunny-dtmf', icon: '☻', emptyText: 'Upload tracks to the existing Bad Bunny folder.' },
  { name: 'DJ SPIKE MIXES', subtitle: 'PRACTICE SESSIONS', key: 'DJ_SPIKE_MIXES', api: '/list/dj-spike-mixes', icon: '🎧', emptyText: 'Upload mixes to the existing DJ SPIKE practice sessions folder.' },
  { name: 'TÍPICO', key: 'TIPICO', api: '/list/tipico', icon: '♬', emptyText: 'Upload songs to music/Tipico/' },
  { name: 'PUNTA', key: 'PUNTA', api: '/list/punta', icon: '♫', emptyText: 'Upload songs to music/Punta/' },
  { name: 'CUMBIA', key: 'CUMBIA', api: '/list/cumbia', icon: '♩', emptyText: 'Upload songs to music/Cumbia/' },
  { name: 'SALSA', key: 'SALSA', api: '/list/salsa', icon: '♬', emptyText: 'Upload songs to music/Salsa/' },
  { name: 'RETRO', key: 'RETRO', api: '/list/retro', icon: '◷', emptyText: 'Upload songs to music/Retro/' },
  { name: 'MERENGUE', key: 'MERENGUE', api: '/list/merengue', icon: '♫', emptyText: 'Upload songs to music/Merengue/' },
  { name: 'DEMBOW', key: 'DEMBOW', api: '/list/dembow', icon: '♫', emptyText: 'Upload songs to music/dembow/' },
  { name: 'VALLENATO', key: 'VALLENATO', api: '/list/vallenato', icon: '♬', emptyText: 'Upload songs to music/Vallenato/' },
  { name: 'DE TODO UN POCO', key: 'DE_TODO_UN_POCO', api: '/list/de-todo-un-poco', icon: '✦', emptyText: 'Upload songs to music/De Todo Un Poco/' },
  { name: 'REGIONAL MEXICANO', key: 'REGIONAL_MEXICANO', api: '/list/regional-mexicano', icon: '♪', emptyText: 'Upload songs to music/Regional Mexicano/' },
  { name: 'POP / ROCK', key: 'POP_ROCK', api: '/list/pop-rock', icon: '⚡', emptyText: 'Upload songs to music/Pop-Rock/' },
  { name: 'ROCK ALTERNATIVO', key: 'ROCK_ALTERNATIVO', api: '/list/rock-alternativo', icon: '◆', emptyText: 'Upload songs to music/Rock Alternativo/' }
];

let tracks = [];
let current = 0;
let shuffle = false;
let activeLibrary = null; // null = collections, "__FAVORITES__" = favorites
let currentSearch = '';

function addAppStyles() {
  const style = document.createElement('style');
  style.textContent = `
    .library-home { width:100%; }
    .library-intro { margin:0 0 15px; color:#aaa; font-size:11px; line-height:1.6; }
    .library-folder-grid { display:grid; grid-template-columns:repeat(2,minmax(0,1fr)); gap:11px; }
    .library-folder {
      position:relative; min-height:112px; padding:14px 12px; overflow:hidden;
      display:flex; flex-direction:column; align-items:flex-start; justify-content:space-between;
      border:1px solid rgba(213,31,56,.42); border-radius:12px;
      background:linear-gradient(145deg,rgba(104,13,31,.42),#151515 72%);
      color:#fff; text-align:left; cursor:pointer; transition:transform .18s,border-color .18s,background .18s;
    }
    .library-folder:active { transform:scale(.98); }
    .library-folder:hover { border-color:#f22645; background:linear-gradient(145deg,rgba(150,18,43,.48),#171717 72%); }
    .library-folder-icon { width:32px;height:32px;display:grid;place-items:center;border-radius:9px;background:rgba(242,38,69,.15);color:#ff4962;font-size:19px; }
    .library-folder-name { display:block;margin-top:12px;font-family:'Barlow Condensed',sans-serif;font-size:19px;font-weight:900;line-height:1.05;letter-spacing:.5px; }
    .library-folder-subtitle { display:block;margin-top:4px;color:#d8ad55;font-size:8px;font-weight:800;letter-spacing:1px; }
    .library-folder-count { display:block;margin-top:9px;color:#aaa;font-size:9px;font-weight:700;letter-spacing:.6px; }
    .library-folder-arrow { position:absolute;right:12px;bottom:12px;color:#d8ad55;font-size:16px; }
    .library-folder.favorites-folder { border-color:rgba(216,173,85,.48);background:linear-gradient(145deg,rgba(91,64,19,.32),#151515 72%); }
    .library-folder.favorites-folder .library-folder-icon { color:#e5b85d;background:rgba(216,173,85,.14); }
    .library-view { width:100%; }
    .library-back {
      display:inline-flex;align-items:center;gap:7px;margin:0 0 17px;padding:9px 12px;
      border:1px solid rgba(255,255,255,.15);border-radius:8px;background:#171717;color:#eee;
      font-size:10px;font-weight:800;letter-spacing:.5px;cursor:pointer;
    }
    .library-view-heading { margin:0;color:#fff;font-family:'Barlow Condensed',sans-serif;font-size:29px;font-weight:900;line-height:1.05; }
    .library-view-subtitle { margin:5px 0 13px;color:#d8ad55;font-size:9px;font-weight:800;letter-spacing:1.3px; }
    .library-view-meta { margin:0 0 12px;color:#999;font-size:10px;font-weight:700; }
    .library-search-wrap { margin:0 0 13px; }
    .library-search {
      width:100%;min-height:42px;padding:0 13px;border:1px solid rgba(213,31,56,.45);
      border-radius:9px;outline:none;background:#111;color:#fff;font:12px 'Montserrat',sans-serif;
    }
    .library-search:focus { border-color:#f22645;box-shadow:0 0 0 2px rgba(242,38,69,.12); }
    .music-category-empty,.favorites-empty {
      margin:8px 0 15px;padding:14px;border:1px dashed rgba(255,255,255,.16);
      border-radius:9px;background:rgba(255,255,255,.025);color:#aaa;font-size:11px;line-height:1.7;
    }
    .music-track-row { display:flex;align-items:center;gap:10px;width:100%;min-width:0;min-height:59px;padding:10px 4px;border-bottom:1px solid rgba(255,255,255,.09);background:transparent; }
    .music-track-number { width:22px;flex-shrink:0;color:#999;font-size:11px;text-align:center; }
    .music-track-info { flex:1;min-width:0; }
    .music-track-name { color:#fff;font-size:12px;font-weight:700;line-height:1.4;overflow-wrap:anywhere; }
    .music-track-artist { margin-top:3px;color:#999;font-size:9px; }
    .music-track-row button { flex-shrink:0;padding:5px;border:0;background:transparent;cursor:pointer; }
    .music-track-like { display:flex;align-items:center;gap:4px;color:#f22645; }
    .music-like-heart { font-size:21px;line-height:1; }
    .music-like-count { color:#bbb;font-size:10px;font-weight:700; }
    .music-track-play { color:#fff;font-size:19px; }
    .music-track-row.playing .music-track-name { color:#ff4962; }
    @media(max-width:360px) {
      .library-folder-grid { gap:8px; }
      .library-folder { min-height:105px;padding:11px 9px; }
      .library-folder-name { font-size:17px; }
      .music-track-row { gap:6px; }
    }
  `;
  document.head.appendChild(style);
}
addAppStyles();

function getFavorites() {
  try { return JSON.parse(localStorage.getItem('djSpikeFavorites') || '[]'); }
  catch (error) { return []; }
}

function toggleFavorite(track) {
  const favorites = getFavorites();
  const index = favorites.indexOf(track.url);
  if (index === -1) favorites.push(track.url);
  else favorites.splice(index, 1);
  try { localStorage.setItem('djSpikeFavorites', JSON.stringify(favorites)); }
  catch (error) { console.error('Unable to save favorites:', error); }
}

function getLikeCounts() {
  try { return JSON.parse(localStorage.getItem('djSpikeLikeCounts') || '{}'); }
  catch (error) { return {}; }
}

function getLikeCount(track) {
  return Number(getLikeCounts()[track.url]) || 0;
}

function incrementLikeCount(track) {
  const counts = getLikeCounts();
  counts[track.url] = (Number(counts[track.url]) || 0) + 1;
  try { localStorage.setItem('djSpikeLikeCounts', JSON.stringify(counts)); }
  catch (error) { console.error('Unable to save like count:', error); }
}

function setVinylPlaying(isPlaying) {
  if (playerVinyl) playerVinyl.classList.toggle('is-playing', isPlaying);
}

function categoryLabel(category) {
  const library = MUSIC_LIBRARIES.find(item => item.key === category);
  return library ? library.name : 'DJ SPIKE ENT';
}

function updateMediaSession() {
  if (!('mediaSession' in navigator)) return;
  const track = tracks[current];
  if (!track) return;
  if ('MediaMetadata' in window) {
    const logoArtwork = new URL('./dj-spike-lockscreen-artwork.png', document.baseURI).href;
    navigator.mediaSession.metadata = new MediaMetadata({
      title: track.title,
      artist: 'DJ SPIKE ENT',
      album: categoryLabel(track.category),
      artwork: [
        { src: logoArtwork, sizes: '512x512', type: 'image/png' },
        { src: logoArtwork, sizes: '256x256', type: 'image/png' }
      ]
    });
  }
  navigator.mediaSession.playbackState = audio.paused ? 'paused' : 'playing';
}

function updatePositionState() {
  if (!('mediaSession' in navigator) || typeof navigator.mediaSession.setPositionState !== 'function') return;
  if (!Number.isFinite(audio.duration) || audio.duration <= 0) return;
  try {
    navigator.mediaSession.setPositionState({
      duration: audio.duration, playbackRate: audio.playbackRate,
      position: Math.min(audio.currentTime, audio.duration)
    });
  } catch (error) {}
}

function getVisibleTracks() {
  if (activeLibrary === '__FAVORITES__') {
    const favorites = getFavorites();
    return tracks.filter(track => favorites.includes(track.url));
  }
  return tracks.filter(track => track.category === activeLibrary);
}

function renderTrackRows(container, list) {
  container.innerHTML = '';
  if (!list.length) {
    const empty = document.createElement('div');
    empty.className = activeLibrary === '__FAVORITES__' ? 'favorites-empty' : 'music-category-empty';
    if (activeLibrary === '__FAVORITES__') {
      empty.textContent = 'Your favorites will appear here when you tap the heart beside a song.';
    } else {
      const library = MUSIC_LIBRARIES.find(item => item.key === activeLibrary);
      empty.textContent = currentSearch
        ? 'No songs match "' + currentSearch + '". Try another search.'
        : ((library && library.emptyText) || 'No tracks in this folder yet.');
    }
    container.appendChild(empty);
    return;
  }
  list.forEach((track, position) => container.appendChild(createTrackRow(track, position + 1)));
}

function createTrackRow(track, number) {
  const index = tracks.indexOf(track);
  const row = document.createElement('div');
  row.className = 'music-track-row';
  if (audio.src && audio.src === track.url && !audio.paused) row.classList.add('playing');

  const songNumber = document.createElement('div');
  songNumber.className = 'music-track-number';
  songNumber.textContent = number;

  const info = document.createElement('div');
  info.className = 'music-track-info';

  const title = document.createElement('div');
  title.className = 'music-track-name';
  title.textContent = track.title;

  const artist = document.createElement('div');
  artist.className = 'music-track-artist';
  artist.textContent = track.category === 'DJ_SPIKE_MIXES' ? 'PRACTICE SESSIONS' : categoryLabel(track.category);
  info.append(title, artist);

  const likeButton = document.createElement('button');
  likeButton.className = 'music-track-like';
  likeButton.type = 'button';
  likeButton.setAttribute('aria-label', 'Like and favorite song');

  const heart = document.createElement('span');
  heart.className = 'music-like-heart';
  const likeCount = document.createElement('span');
  likeCount.className = 'music-like-count';

  function updateHeartDisplay() {
    const liked = getFavorites().includes(track.url);
    heart.textContent = liked ? '♥' : '♡';
    heart.style.color = liked ? '#f22645' : '#aaa';
    likeCount.textContent = getLikeCount(track);
    likeButton.setAttribute('aria-label', getLikeCount(track) + ' likes. ' + (liked ? 'Remove from favorites' : 'Add to favorites'));
  }
  likeButton.append(heart, likeCount);
  likeButton.addEventListener('click', () => {
    incrementLikeCount(track);
    toggleFavorite(track);
    refreshOpenLibrary();
  });
  updateHeartDisplay();

  const play = document.createElement('button');
  play.className = 'music-track-play';
  play.type = 'button';
  play.textContent = '▶';
  play.setAttribute('aria-label', 'Play song');
  play.addEventListener('click', () => loadTrack(index));

  row.append(songNumber, info, likeButton, play);
  return row;
}

function renderCollections() {
  if (!musicGrid) return;
  activeLibrary = null;
  currentSearch = '';
  musicGrid.innerHTML = '';

  const home = document.createElement('div');
  home.className = 'library-home';

  const intro = document.createElement('p');
  intro.className = 'library-intro';
  intro.textContent = 'Choose a collection to explore. Your songs are organized by music style.';
  home.appendChild(intro);

  const grid = document.createElement('div');
  grid.className = 'library-folder-grid';

  const favorites = getFavorites();
  const favoriteTracks = tracks.filter(track => favorites.includes(track.url));
  const favButton = document.createElement('button');
  favButton.type = 'button';
  favButton.className = 'library-folder favorites-folder';
  favButton.innerHTML = '<span class="library-folder-icon">♥</span><span><span class="library-folder-name">MY FAVORITES</span><span class="library-folder-count">' + favoriteTracks.length + ' SAVED TRACKS</span></span><span class="library-folder-arrow">›</span>';
  favButton.addEventListener('click', () => openLibrary('__FAVORITES__'));
  grid.appendChild(favButton);

  MUSIC_LIBRARIES.forEach(library => {
    const count = tracks.filter(track => track.category === library.key).length;
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'library-folder';
    const icon = document.createElement('span');
    icon.className = 'library-folder-icon';
    icon.textContent = library.icon;
    const details = document.createElement('span');
    const name = document.createElement('span');
    name.className = 'library-folder-name';
    name.textContent = library.name;
    details.appendChild(name);
    if (library.subtitle) {
      const subtitle = document.createElement('span');
      subtitle.className = 'library-folder-subtitle';
      subtitle.textContent = library.subtitle;
      details.appendChild(subtitle);
    }
    const countLabel = document.createElement('span');
    countLabel.className = 'library-folder-count';
    countLabel.textContent = count + (library.key === 'DJ_SPIKE_MIXES' ? ' MIXES' : ' SONGS');
    details.appendChild(countLabel);
    const arrow = document.createElement('span');
    arrow.className = 'library-folder-arrow';
    arrow.textContent = '›';
    button.append(icon, details, arrow);
    button.addEventListener('click', () => openLibrary(library.key));
    grid.appendChild(button);
  });

  home.appendChild(grid);
  musicGrid.appendChild(home);
}

function openLibrary(key) {
  activeLibrary = key;
  currentSearch = '';
  renderOpenLibrary();
}

function renderOpenLibrary() {
  if (!musicGrid) return;
  musicGrid.innerHTML = '';

  const view = document.createElement('div');
  view.className = 'library-view';

  const back = document.createElement('button');
  back.type = 'button';
  back.className = 'library-back';
  back.textContent = '←  ALL COLLECTIONS';
  back.addEventListener('click', renderCollections);
  view.appendChild(back);

  const isFavorites = activeLibrary === '__FAVORITES__';
  const library = MUSIC_LIBRARIES.find(item => item.key === activeLibrary);
  const heading = document.createElement('h3');
  heading.className = 'library-view-heading';
  heading.textContent = isFavorites ? 'MY FAVORITES' : (library ? library.name : 'MUSIC');
  view.appendChild(heading);

  if (!isFavorites && library && library.subtitle) {
    const subtitle = document.createElement('div');
    subtitle.className = 'library-view-subtitle';
    subtitle.textContent = library.subtitle;
    view.appendChild(subtitle);
  }

  const list = getVisibleTracks();
  const meta = document.createElement('div');
  meta.className = 'library-view-meta';
  meta.id = 'libraryViewMeta';
  meta.textContent = list.length + (isFavorites ? ' SAVED TRACKS' : (activeLibrary === 'DJ_SPIKE_MIXES' ? ' MIXES' : ' SONGS'));
  view.appendChild(meta);

  const searchWrap = document.createElement('div');
  searchWrap.className = 'library-search-wrap';
  const search = document.createElement('input');
  search.className = 'library-search';
  search.type = 'search';
  search.placeholder = 'Search in this folder...';
  search.setAttribute('aria-label', 'Search songs in this folder');
  search.value = currentSearch;
  search.addEventListener('input', () => {
    currentSearch = search.value.trim().toLowerCase();
    renderVisibleListOnly();
  });
  searchWrap.appendChild(search);
  view.appendChild(searchWrap);

  const rows = document.createElement('div');
  rows.id = 'libraryTrackRows';
  view.appendChild(rows);
  musicGrid.appendChild(view);
  renderTrackRows(rows, filterVisibleTracks(list));
}

function filterVisibleTracks(list) {
  if (!currentSearch) return list;
  return list.filter(track => track.title.toLowerCase().includes(currentSearch));
}

function renderVisibleListOnly() {
  const rows = document.getElementById('libraryTrackRows');
  const meta = document.getElementById('libraryViewMeta');
  if (!rows) return;
  const list = filterVisibleTracks(getVisibleTracks());
  if (meta) meta.textContent = list.length + ' TRACKS';
  renderTrackRows(rows, list);
}

function refreshOpenLibrary() {
  if (activeLibrary === null) renderCollections();
  else renderVisibleListOnly();
}

async function loadLibrary(library) {
  try {
    const response = await fetch(API_BASE + library.api, { cache: 'no-store' });
    if (!response.ok) throw new Error(library.name + ' library unavailable: HTTP ' + response.status);
    const data = await response.json();
    if (!Array.isArray(data.tracks)) throw new Error('Invalid music library response for ' + library.name);

    return data.tracks.filter(track => {
      const trackKey = track.key || track.url || '';
      if (!trackKey || !track.url) return false;
      const extension = trackKey.split('?')[0].split('.').pop().toLowerCase();
      return ['mp3', 'm4a', 'wav', 'flac'].includes(extension);
    }).map(track => ({
      title: track.title || 'Untitled Track',
      url: track.url,
      category: library.key
    }));
  } catch (error) {
    console.error(library.name + ' loading error:', error);
    return [];
  }
}

async function loadMusicLibraries() {
  if (message) message.textContent = 'Loading your music libraries...';
  const results = await Promise.all(MUSIC_LIBRARIES.map(library => loadLibrary(library)));
  tracks = results.flat();
  current = 0;
  renderCollections();

  const total = tracks.length;
  const loadedCategories = results.filter(list => list.length > 0).length;
  if (message) {
    message.textContent = total
      ? 'Music ready — ' + total + ' tracks across ' + loadedCategories + ' collections'
      : 'Your music collections are ready. Add songs to your R2 folders to fill them.';
  }
}

function loadTrack(index) {
  if (!tracks.length) {
    if (message) message.textContent = 'Your music collections are ready for songs.';
    if (status) status.textContent = 'No tracks available';
    return;
  }
  current = (index + tracks.length) % tracks.length;
  setVinylPlaying(false);
  audio.src = tracks[current].url;
  audio.load();
  if (trackTitle) trackTitle.textContent = tracks[current].title;
  if (status) status.textContent = categoryLabel(tracks[current].category);
  updateMediaSession();
  refreshOpenLibrary();
  if (message) message.textContent = 'Loading mix...';
  audio.play().catch(() => {
    if (message) message.textContent = 'Tap play to start listening';
    setVinylPlaying(false);
  });
}

function nextTrack() {
  if (!tracks.length) return;
  let next = current + 1;
  if (shuffle && tracks.length > 1) {
    do { next = Math.floor(Math.random() * tracks.length); } while (next === current);
  }
  loadTrack(next);
}

function previousTrack() {
  if (!tracks.length) return;
  loadTrack(current - 1);
}

if (playButton) {
  playButton.addEventListener('click', () => {
    if (!tracks.length) {
      if (message) message.textContent = 'Your music collections are ready — upload songs to listen.';
      return;
    }
    if (audio.paused) {
      if (!audio.src) loadTrack(current);
      else audio.play().catch(() => { if (message) message.textContent = 'Tap play to start listening'; });
    } else audio.pause();
  });
}

audio.addEventListener('playing', () => {
  if (playButton) playButton.textContent = 'Ⅱ';
  if (message) message.textContent = 'Now playing';
  setVinylPlaying(true);
  updateMediaSession();
  refreshOpenLibrary();
});

audio.addEventListener('pause', () => {
  if (playButton) playButton.textContent = '▶';
  setVinylPlaying(false);
  if ('mediaSession' in navigator) navigator.mediaSession.playbackState = 'paused';
  refreshOpenLibrary();
});

audio.addEventListener('waiting', () => setVinylPlaying(false));
audio.addEventListener('stalled', () => setVinylPlaying(false));
audio.addEventListener('ended', () => { setVinylPlaying(false); nextTrack(); });
audio.addEventListener('error', () => {
  setVinylPlaying(false);
  if (playButton) playButton.textContent = '▶';
  if (message) message.textContent = 'Unable to load this mix';
});
audio.addEventListener('loadedmetadata', updatePositionState);
audio.addEventListener('timeupdate', updatePositionState);

if ('mediaSession' in navigator) {
  const session = navigator.mediaSession;
  function setMediaAction(action, handler) {
    try { session.setActionHandler(action, handler); } catch (error) {}
  }
  setMediaAction('play', () => {
    if (!audio.src) loadTrack(current);
    else audio.play().catch(() => {});
  });
  setMediaAction('pause', () => audio.pause());
  setMediaAction('nexttrack', nextTrack);
  setMediaAction('previoustrack', previousTrack);
}

if (nextButton) nextButton.addEventListener('click', nextTrack);
if (prevButton) prevButton.addEventListener('click', previousTrack);
if (shuffleButton) {
  shuffleButton.addEventListener('click', event => {
    shuffle = !shuffle;
    event.currentTarget.classList.toggle('active', shuffle);
    if (message) message.textContent = shuffle ? 'Shuffle on' : 'Shuffle off';
  });
}

if (trackTitle) trackTitle.textContent = 'DJ SPIKE ENT';
if (status) status.textContent = 'Your music player';
setVinylPlaying(false);
renderCollections();
loadMusicLibraries();

if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  });
}
