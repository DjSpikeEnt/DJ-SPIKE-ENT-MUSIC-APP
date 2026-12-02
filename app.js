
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

const BACHATA_API = API_BASE + '/list/bachata';
const BAD_BUNNY_API = API_BASE + '/list/bad-bunny-dtmf';
const DJ_SPIKE_API = API_BASE + '/list/dj-spike-mixes';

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
    return JSON.parse(
      localStorage.getItem('djSpikeFavorites') || '[]'
    );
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
    localStorage.setItem(
      'djSpikeFavorites',
      JSON.stringify(favorites)
    );
  } catch (error) {
    console.error('Unable to save favorites:', error);
  }
}

// LIKE COUNTS
function getLikeCounts() {
  try {
    return JSON.parse(
      localStorage.getItem('djSpikeLikeCounts') || '{}'
    );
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
    localStorage.setItem(
      'djSpikeLikeCounts',
      JSON.stringify(counts)
    );
  } catch (error) {
    console.error('Unable to save like count:', error);
  }
}

// VINYL CONTROL
function setVinylPlaying(isPlaying) {
  if (!playerVinyl) return;
  playerVinyl.classList.toggle('is-playing', isPlaying);
}

// UPDATE LOCK SCREEN INFORMATION
function updateMediaSession() {
  if (!('mediaSession' in navigator)) return;

  const track = tracks[current];
  if (!track) return;

  if ('MediaMetadata' in window) {
    let album = 'DJ SPIKE ENT MIXES';

    if (track.category === 'BACHATA') {
      album = 'BACHATA COLLECTION';
    } else if (track.category === 'BAD_BUNNY_DTMF') {
      album = 'BAD BUNNY - DEBÍ TIRAR MÁS FOTOS';
    } else if (track.category === 'DJ_SPIKE_MIXES') {
      album = 'DJ SPIKE MIXES - PRACTICE SESSIONS';
    }

    navigator.mediaSession.metadata = new MediaMetadata({
      title: track.title,
      artist: 'DJ SPIKE ENT',
      album
    });
  }

  navigator.mediaSession.playbackState =
    audio.paused ? 'paused' : 'playing';
}

function updatePositionState() {
  if (!('mediaSession' in navigator)) return;

  if (typeof navigator.mediaSession.setPositionState !== 'function') {
    return;
  }

  if (!Number.isFinite(audio.duration) || audio.duration <= 0) {
    return;
  }

  try {
    navigator.mediaSession.setPositionState({
      duration: audio.duration,
      playbackRate: audio.playbackRate,
      position: Math.min(audio.currentTime, audio.duration)
    });
  } catch (error) {}
}

// CATEGORY LABEL
function categoryLabel(category) {
  if (category === 'BACHATA') return 'BACHATA';

  if (category === 'BAD_BUNNY_DTMF') {
    return 'Bad Bunny - Debí Tirar Más Fotos';
  }

  if (category === 'DJ_SPIKE_MIXES') {
    return 'DJ SPIKE MIXES';
  }

  return 'DJ SPIKE ENT';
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
      : 'DJ SPIKE ENT';

  info.append(title, artist);

  // HEART AND LIKE COUNT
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
    // Every tap adds one to the count.
    // Removing a favorite never subtracts a like.
    incrementLikeCount(track);

    // Add or remove this song from personal favorites.
    toggleFavorite(track);

    // Refresh both the library and Favorites section.
    renderTracks();
  });

  updateHeartDisplay();

  // PLAY BUTTON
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

  // MY FAVORITES SECTION
  const favoritesHeading = document.createElement('h2');
  favoritesHeading.className = 'favorites-heading';
  favoritesHeading.textContent = '♥ MY FAVORITES';

  musicGrid.appendChild(favoritesHeading);

  const favorites = getFavorites();

  const favoriteTracks = tracks.filter(track =>
    favorites.includes(track.url)
  );

  const favoritesCount = document.createElement('div');
  favoritesCount.className = 'music-category-count';
  favoritesCount.textContent =
    favoriteTracks.length + ' FAVORITE SONGS';

  musicGrid.appendChild(favoritesCount);

  if (favoriteTracks.length) {
    favoriteTracks.forEach((track, position) => {
      musicGrid.appendChild(
        createTrackRow(track, position + 1)
      );
    });
  } else {
    const empty = document.createElement('div');
    empty.className = 'favorites-empty';
    empty.textContent =
      'Your favorites will appear here when you tap a heart ♥';

    musicGrid.appendChild(empty);
  }

  // ALL MUSIC CATEGORIES
  const categories = [
    { name: 'BACHATA', key: 'BACHATA' },
    {
      name: 'Bad Bunny - Debí Tirar Más Fotos',
      key: 'BAD_BUNNY_DTMF'
    },
    {
      name: 'DJ SPIKE MIXES',
      subtitle: 'PRACTICE SESSIONS',
      key: 'DJ_SPIKE_MIXES'
    }
  ];

  categories.forEach(category => {
    const categoryTracks = tracks.filter(
      track => track.category === category.key
    );

    if (!categoryTracks.length) return;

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

    categoryTracks.forEach((track, position) => {
      musicGrid.appendChild(
        createTrackRow(track, position + 1)
      );
    });
  });
}

// LOAD A MUSIC LIBRARY
async function loadLibrary(api, category, label, extensions) {
  try {
    const response = await fetch(api, {
      cache: 'no-store'
    });

    if (!response.ok) {
      throw new Error(label + ' library unavailable');
    }

    const data = await response.json();

    if (!Array.isArray(data.tracks)) {
      throw new Error('Invalid music library');
    }

    return data.tracks
      .filter(track => {
        const trackKey = track.key || track.url || '';
        if (!trackKey) return false;

        const extension = trackKey
          .split('?')[0]
          .split('.')
          .pop()
          .toLowerCase();

        return extensions.includes(extension);
      })
      .filter(track => track.url)
      .map(track => ({
        title: track.title || 'Untitled Track',
        url: track.url,
        category
      }));

  } catch (error) {
    console.error(label + ' loading error:', error);
    return [];
  }
}

// LOAD ALL THREE MUSIC LIBRARIES
async function loadMusicLibraries() {
  message.textContent = 'Loading your music libraries...';

  const results = await Promise.all([
    loadLibrary(BACHATA_API, 'BACHATA', 'Bachata', ['mp3', 'm4a', 'wav', 'flac']),
    loadLibrary(
      BAD_BUNNY_API,
      'BAD_BUNNY_DTMF',
      'Bad Bunny',
      ['mp3', 'm4a', 'wav', 'flac']
    ),
    loadLibrary(
      DJ_SPIKE_API,
      'DJ_SPIKE_MIXES',
      'DJ SPIKE MIXES',
      ['mp3', 'm4a', 'wav', 'flac']
    )
  ]);

  tracks = [
    ...results[0],
    ...results[1],
    ...results[2]
  ];

  current = 0;
  renderTracks();

  const total = tracks.length;

  message.textContent = total
    ? 'Music ready — ' +
      results[0].length + ' Bachata, ' +
      results[1].length + ' Bad Bunny and ' +
      results[2].length + ' DJ SPIKE mixes loaded'
    : 'No music was loaded. Please refresh and try again.';
}

// LOAD AND PLAY A TRACK
function loadTrack(index) {
  if (!tracks.length) {
    message.textContent = 'Your mixes are coming soon';
    status.textContent = 'No tracks available';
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

  message.textContent = 'Loading mix...';

  audio.play().catch(() => {
    message.textContent = 'Tap play to start listening';
    setVinylPlaying(false);
  });
}

// PLAY / PAUSE BUTTON
playButton.addEventListener('click', () => {
  if (!tracks.length) {
    message.textContent = 'Your mixes are coming soon';
    return;
  }

  if (audio.paused) {
    if (!audio.src) {
      loadTrack(current);
    } else {
      audio.play().catch(() => {
        message.textContent = 'Tap play to start listening';
      });
    }
  } else {
    audio.pause();
  }
});

// START VINYL WHEN AUDIO IS PLAYING
audio.addEventListener('playing', () => {
  playButton.textContent = 'Ⅱ';
  message.textContent = 'Now playing';

  setVinylPlaying(true);
  updateMediaSession();
});

// PAUSE VINYL
audio.addEventListener('pause', () => {
  playButton.textContent = '▶';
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
  playButton.textContent = '▶';
  message.textContent = 'Unable to load this mix';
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
nextButton.addEventListener('click', nextTrack);
prevButton.addEventListener('click', previousTrack);

shuffleButton.addEventListener('click', event => {
  shuffle = !shuffle;
  event.currentTarget.classList.toggle('active', shuffle);

  message.textContent = shuffle ? 'Shuffle on' : 'Shuffle off';
});

// INITIAL DISPLAY
trackTitle.textContent = 'DJ SPIKE ENT';
status.textContent = 'Your music player';

setVinylPlaying(false);

renderTracks();
loadMusicLibraries();

// SERVICE WORKER
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker
      .register('./sw.js')
      .catch(() => {});
  });
}
