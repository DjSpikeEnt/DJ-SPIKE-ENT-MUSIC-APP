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

// MUSIC PLAYER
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

// All 14 music libraries. API paths and category keys must match the Worker.
const MUSIC_LIBRARIES = [
  {
    name: 'BACHATA',
    key: 'BACHATA',
    api: '/list/bachata',
    emptyText: 'Upload Bachata tracks to music/Dalvin La Melodia Pack/'
  },
  {
    name: 'Bad Bunny - Debí Tirar Más Fotos',
    key: 'BAD_BUNNY_DTMF',
    api: '/list/bad-bunny-dtmf',
    emptyText: 'Upload tracks to the existing Bad Bunny folder.'
  },
  {
    name: 'DJ SPIKE MIXES',
    subtitle: 'PRACTICE SESSIONS',
    key: 'DJ_SPIKE_MIXES',
    api: '/list/dj-spike-mixes',
    emptyText: 'Upload mixes to the existing DJ SPIKE practice sessions folder.'
  },
  {
    name: 'TÍPICO',
    key: 'TIPICO',
    api: '/list/tipico',
    emptyText: 'Upload songs to music/Tipico/'
  },
  {
    name: 'PUNTA',
    key: 'PUNTA',
    api: '/list/punta',
    emptyText: 'Upload songs to music/Punta/'
  },
  {
    name: 'CUMBIA',
    key: 'CUMBIA',
    api: '/list/cumbia',
    emptyText: 'Upload songs to music/Cumbia/'
  },
  {
    name: 'SALSA',
    key: 'SALSA',
    api: '/list/salsa',
    emptyText: 'Upload songs to music/Salsa/'
  },
  {
    name: 'RETRO',
    key: 'RETRO',
    api: '/list/retro',
    emptyText: 'Upload songs to music/Retro/'
  },
  {
    name: 'MERENGUE',
    key: 'MERENGUE',
    api: '/list/merengue',
    emptyText: 'Upload songs to music/Merengue/'
  },
  {
    name: 'VALLENATO',
    key: 'VALLENATO',
    api: '/list/vallenato',
    emptyText: 'Upload songs to music/Vallenato/'
  },
  {
    name: 'DE TODO UN POCO',
    key: 'DE_TODO_UN_POCO',
    api: '/list/de-todo-un-poco',
    emptyText: 'Upload songs to music/De Todo Un Poco/'
  },
  {
    name: 'REGIONAL MEXICANO',
    key: 'REGIONAL_MEXICANO',
    api: '/list/regional-mexicano',
    emptyText: 'Upload songs to music/Regional Mexicano/'
  },
  {
    name: 'POP / ROCK',
    key: 'POP_ROCK',
    api: '/list/pop-rock',
    emptyText: 'Upload songs to music/Pop-Rock/'
  },
  {
    name: 'ROCK ALTERNATIVO',
    key: 'ROCK_ALTERNATIVO',
    api: '/list/rock-alternativo',
    emptyText: 'Upload songs to music/Rock Alternativo/'
  }
];

let tracks = [];
let current = 0;
let shuffle = false;

// MUSIC LIBRARY STYLING
const listStyle = document.createElement('style');

listStyle.textContent = `
  .music-category-title {
    margin: 28px 0 8px;
    color: #ffffff;
    font-size: 19px;
    font-weight: 800;
    letter-spacing: 1px;
  }

  .music-category-subtitle {
    color: #e33b45;
    font-size: 12px;
    font-weight: 700;
    letter-spacing: 1px;
    margin: 0 0 10px;
  }

  .music-category-count {
    color: #999999;
    font-size: 11px;
    font-weight: 600;
    margin-bottom: 12px;
  }

  .music-category-empty {
    color: #888888;
    font-size: 12px;
    padding: 10px 12px;
    margin: 0 0 12px;
    border: 1px dashed rgba(255,255,255,0.14);
    border-radius: 8px;
    background: rgba(255,255,255,0.025);
  }

  .music-track-row {
    display: flex;
    align-items: center;
    gap: 11px;
    width: 100%;
    min-width: 0;
    padding: 11px 4px;
    border-bottom: 1px solid rgba(255,255,255,0.10);
    background: transparent;
  }

  .music-track-number {
    width: 22px;
    flex-shrink: 0;
    color: #b9b9b9;
    font-size: 13px;
    text-align: center;
  }

  .music-track-info {
    flex: 1;
    min-width: 0;
  }

  .music-track-name {
    color: #ffffff;
    font-size: 13px;
    font-weight: 600;
    line-height: 1.4;
    overflow-wrap: anywhere;
  }

  .music-track-artist {
    color: #999999;
    font-size: 11px;
    margin-top: 3px;
  }

  .music-track-row button {
    border: 0;
    background: transparent;
    cursor: pointer;
    flex-shrink: 0;
    padding: 5px;
    font-size: 19px;
  }

  .music-track-like {
    color: #e33b45;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 4px;
    min-width: 43px;
  }

  .music-like-heart {
    font-size: 21px;
    line-height: 1;
  }

  .music-like-count {
    color: #cccccc;
    font-size: 11px;
    font-weight: 700;
  }

  .music-track-play {
    color: #ffffff;
    font-size: 21px !important;
  }

  .music-track-row.playing .music-track-name {
    color: #e33b45;
  }

  .favorites-heading {
    margin: 20px 0 8px;
    padding: 13px 12px;
    border-left: 3px solid #e33b45;
    background: rgba(227,59,69,0.10);
    color: #ffffff;
    font-size: 19px;
    font-weight: 800;
    letter-spacing: 1px;
  }

  .favorites-empty {
    color: #999999;
    font-size: 13px;
    padding: 12px 4px 18px;
  }
`;

document.head.appendChild(listStyle);

// FAVORITES STORAGE
function getFavorites() {
  try {
    return JSON.parse(localStorage.getItem('djSpikeFavorites') || '[]');
  } catch (error) {
    return [];
  }
}

function toggleFavorite(track) {
  const favorites = getFavorites();
  const index = favorites.indexOf(track.url);

  if (index === -1) {
    favorites.push(track.url);
  } else {
    favorites.splice(index, 1);
  }

  try {
    localStorage.setItem('djSpikeFavorites', JSON.stringify(favorites));
  } catch (error) {
    console.error('Unable to save favorites:', error);
  }
}

// LIKE COUNTS
function getLikeCounts() {
  try {
    return JSON.parse(localStorage.getItem('djSpikeLikeCounts') || '{}');
  } catch (error) {
    return {};
  }
}

function getLikeCount(track) {
  const counts = getLikeCounts();
  return Number(counts[track.url]) || 0;
}

function incrementLikeCount(track) {
  const counts = getLikeCounts();
  counts[track.url] = (Number(counts[track.url]) || 0) + 1;

  try {
    localStorage.setItem('djSpikeLikeCounts', JSON.stringify(counts));
  } catch (error) {
    console.error('Unable to save like count:', error);
  }
}

// VINYL CONTROL
function setVinylPlaying(isPlaying) {
  if (!playerVinyl) return;
  playerVinyl.classList.toggle('is-playing', isPlaying);
}

// CATEGORY LABEL
function categoryLabel(category) {
  const library = MUSIC_LIBRARIES.find(item => item.key === category);
  return library ? library.name : 'DJ SPIKE ENT';
}

// UPDATE LOCK SCREEN INFORMATION
function updateMediaSession() {
  if (!('mediaSession' in navigator)) return;

  const track = tracks[current];
  if (!track) return;

  if ('MediaMetadata' in window) {
    navigator.mediaSession.metadata = new MediaMetadata({
      title: track.title,
      artist: 'DJ SPIKE ENT',
      album: categoryLabel(track.category)
    });
  }

  navigator.mediaSession.playbackState = audio.paused ? 'paused' : 'playing';
}

function updatePositionState() {
  if (!('mediaSession' in navigator)) return;
  if (typeof navigator.mediaSession.setPositionState !== 'function') return;
  if (!Number.isFinite(audio.duration) || audio.duration <= 0) return;

  try {
    navigator.mediaSession.setPositionState({
      duration: audio.duration,
      playbackRate: audio.playbackRate,
      position: Math.min(audio.currentTime, audio.duration)
    });
  } catch (error) {}
}

// CREATE A SONG ROW
function createTrackRow(track, number) {
  const index = tracks.indexOf(track);

  const row = document.createElement('div');
  row.className = 'music-track-row';

  if (audio.src && audio.src === track.url && !audio.paused) {
    row.classList.add('playing');
  }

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
  artist.textContent =
    track.category === 'DJ_SPIKE_MIXES'
      ? 'PRACTICE SESSIONS'
      : categoryLabel(track.category);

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
    heart.style.color = liked ? '#e33b45' : '#aaaaaa';
    likeCount.textContent = getLikeCount(track);
    likeButton.setAttribute(
      'aria-label',
      getLikeCount(track) + ' likes. ' +
      (liked ? 'Remove from favorites' : 'Add to favorites')
    );
  }

  likeButton.append(heart, likeCount);

  likeButton.addEventListener('click', () => {
    incrementLikeCount(track);
    toggleFavorite(track);
    renderTracks();
  });

  updateHeartDisplay();

  const play = document.createElement('button');
  play.className = 'music-track-play';
  play.type = 'button';
  play.textContent = '▶';
  play.setAttribute('aria-label', 'Play song');

  play.addEventListener('click', () => {
    loadTrack(index);
  });

  row.append(songNumber, info, likeButton, play);
  return row;
}

// DISPLAY MUSIC LIBRARY AND FAVORITES
function renderTracks() {
  if (!musicGrid) return;

  musicGrid.innerHTML = '';

  const favoritesHeading = document.createElement('h2');
  favoritesHeading.className = 'favorites-heading';
  favoritesHeading.textContent = '♥ MY FAVORITES';
  musicGrid.appendChild(favoritesHeading);

  const favorites = getFavorites();
  const favoriteTracks = tracks.filter(track => favorites.includes(track.url));

  const favoritesCount = document.createElement('div');
  favoritesCount.className = 'music-category-count';
  favoritesCount.textContent = favoriteTracks.length + ' FAVORITE SONGS';
  musicGrid.appendChild(favoritesCount);

  if (favoriteTracks.length) {
    favoriteTracks.forEach((track, position) => {
      musicGrid.appendChild(createTrackRow(track, position + 1));
    });
  } else {
    const empty = document.createElement('div');
    empty.className = 'favorites-empty';
    empty.textContent = 'Your favorites will appear here when you tap a heart ♥';
    musicGrid.appendChild(empty);
  }

  // Show every category, including folders that are not populated yet.
  MUSIC_LIBRARIES.forEach(category => {
    const categoryTracks = tracks.filter(track => track.category === category.key);

    const heading = document.createElement('h2');
    heading.className = 'music-category-title';
    heading.textContent = category.name;
    musicGrid.appendChild(heading);

    if (category.subtitle) {
      const subtitle = document.createElement('div');
      subtitle.className = 'music-category-subtitle';
      subtitle.textContent = category.subtitle;
      musicGrid.appendChild(subtitle);
    }

    const count = document.createElement('div');
    count.className = 'music-category-count';
    count.textContent =
      categoryTracks.length +
      (category.key === 'DJ_SPIKE_MIXES' ? ' MIXES' : ' SONGS');
    musicGrid.appendChild(count);

    if (!categoryTracks.length) {
      const empty = document.createElement('div');
      empty.className = 'music-category-empty';
      empty.textContent = category.emptyText || 'No tracks in this category yet.';
      musicGrid.appendChild(empty);
      return;
    }

    categoryTracks.forEach((track, position) => {
      musicGrid.appendChild(createTrackRow(track, position + 1));
    });
  });
}

// LOAD A MUSIC LIBRARY
async function loadLibrary(library) {
  try {
    const response = await fetch(API_BASE + library.api, {
      cache: 'no-store'
    });

    if (!response.ok) {
      throw new Error(library.name + ' library unavailable: HTTP ' + response.status);
    }

    const data = await response.json();

    if (!Array.isArray(data.tracks)) {
      throw new Error('Invalid music library response for ' + library.name);
    }

    return data.tracks
      .filter(track => {
        const trackKey = track.key || track.url || '';
        if (!trackKey || !track.url) return false;

        const extension = trackKey
          .split('?')[0]
          .split('.')
          .pop()
          .toLowerCase();

        return ['mp3', 'm4a', 'wav', 'flac'].includes(extension);
      })
      .map(track => ({
        title: track.title || 'Untitled Track',
        url: track.url,
        category: library.key
      }));
  } catch (error) {
    console.error(library.name + ' loading error:', error);
    return [];
  }
}

// LOAD ALL MUSIC LIBRARIES
async function loadMusicLibraries() {
  if (message) message.textContent = 'Loading your music libraries...';

  const results = await Promise.all(
    MUSIC_LIBRARIES.map(library => loadLibrary(library))
  );

  tracks = results.flat();
  current = 0;
  renderTracks();

  const total = tracks.length;
  const loadedCategories = results.filter(list => list.length > 0).length;

  if (message) {
    message.textContent = total
      ? 'Music ready — ' + total + ' tracks across ' + loadedCategories + ' categories'
      : 'Your music categories are ready. Upload songs to your R2 folders to fill them.';
  }
}

// LOAD AND PLAY A TRACK
function loadTrack(index) {
  if (!tracks.length) {
    if (message) message.textContent = 'Your mixes are coming soon';
    if (status) status.textContent = 'No tracks available';
    return;
  }

  current = (index + tracks.length) % tracks.length;

  setVinylPlaying(false);
  audio.src = tracks[current].url;
  audio.load();

  trackTitle.textContent = tracks[current].title;
  status.textContent = categoryLabel(tracks[current].category);

  updateMediaSession();
  renderTracks();

  if (message) message.textContent = 'Loading mix...';

  audio.play().catch(() => {
    if (message) message.textContent = 'Tap play to start listening';
    setVinylPlaying(false);
  });
}

// PLAY / PAUSE BUTTON
if (playButton) {
  playButton.addEventListener('click', () => {
    if (!tracks.length) {
      if (message) message.textContent = 'Your music categories are ready — upload songs to listen.';
      return;
    }

    if (audio.paused) {
      if (!audio.src) {
        loadTrack(current);
      } else {
        audio.play().catch(() => {
          if (message) message.textContent = 'Tap play to start listening';
        });
      }
    } else {
      audio.pause();
    }
  });
}

// START VINYL WHEN AUDIO IS PLAYING
audio.addEventListener('playing', () => {
  if (playButton) playButton.textContent = 'Ⅱ';
  if (message) message.textContent = 'Now playing';
  setVinylPlaying(true);
  updateMediaSession();
});

// PAUSE VINYL
audio.addEventListener('pause', () => {
  if (playButton) playButton.textContent = '▶';
  setVinylPlaying(false);

  if ('mediaSession' in navigator) {
    navigator.mediaSession.playbackState = 'paused';
  }
});

// BUFFERING
audio.addEventListener('waiting', () => setVinylPlaying(false));
audio.addEventListener('stalled', () => setVinylPlaying(false));

// TRACK ENDED
audio.addEventListener('ended', () => {
  setVinylPlaying(false);
  nextTrack();
});

// AUDIO ERROR
audio.addEventListener('error', () => {
  setVinylPlaying(false);
  if (playButton) playButton.textContent = '▶';
  if (message) message.textContent = 'Unable to load this mix';
});

audio.addEventListener('loadedmetadata', updatePositionState);
audio.addEventListener('timeupdate', updatePositionState);

// NEXT TRACK
function nextTrack() {
  if (!tracks.length) return;

  let next = current + 1;

  if (shuffle && tracks.length > 1) {
    do {
      next = Math.floor(Math.random() * tracks.length);
    } while (next === current);
  }

  loadTrack(next);
}

// PREVIOUS TRACK
function previousTrack() {
  if (!tracks.length) return;
  loadTrack(current - 1);
}

// MEDIA SESSION / LOCK SCREEN CONTROLS
if ('mediaSession' in navigator) {
  const session = navigator.mediaSession;

  function setMediaAction(action, handler) {
    try {
      session.setActionHandler(action, handler);
    } catch (error) {}
  }

  setMediaAction('play', () => {
    if (!audio.src) {
      loadTrack(current);
    } else {
      audio.play().catch(() => {});
    }
  });

  setMediaAction('pause', () => audio.pause());
  setMediaAction('nexttrack', nextTrack);
  setMediaAction('previoustrack', previousTrack);
}

// PLAYER CONTROLS
if (nextButton) nextButton.addEventListener('click', nextTrack);
if (prevButton) prevButton.addEventListener('click', previousTrack);

if (shuffleButton) {
  shuffleButton.addEventListener('click', event => {
    shuffle = !shuffle;
    event.currentTarget.classList.toggle('active', shuffle);
    if (message) message.textContent = shuffle ? 'Shuffle on' : 'Shuffle off';
  });
}

// INITIAL DISPLAY
if (trackTitle) trackTitle.textContent = 'DJ SPIKE ENT';
if (status) status.textContent = 'Your music player';

setVinylPlaying(false);
renderTracks();
loadMusicLibraries();

// SERVICE WORKER
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  });
}
