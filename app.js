
const nav = document.getElementById('nav');
const menuButton = document.getElementById('menuButton');

menuButton.addEventListener('click', () => {
  nav.classList.toggle('open');
});

nav.querySelectorAll('a').forEach(link => {
  link.addEventListener('click', () => nav.classList.remove('open'));
});

document.getElementById('year').textContent = new Date().getFullYear();

// MUSIC PLAYER
const audio = document.getElementById('audio');
const playButton = document.getElementById('playButton');
const status = document.getElementById('trackStatus');
const message = document.getElementById('playerMessage');
const musicGrid = document.getElementById('musicGrid');
const trackTitle = document.getElementById('trackTitle');
const playerVinyl = document.getElementById('playerVinyl');

const API_BASE = 'https://djspikeent-media-api.djdanyspike.workers.dev';

const BACHATA_API = API_BASE + '/list/bachata';
const BAD_BUNNY_API = API_BASE + '/list/bad-bunny-dtmf';
const DJ_SPIKE_API = API_BASE + '/list/dj-spike-mixes';

const artworkURL = API_BASE + '/media/artwork/Photo.pdf';

// Start with an empty library.
// Tracks are loaded from the three R2 music folders.
let tracks = [];

let current = 0;
let shuffle = false;

// MUSIC LIBRARY DESIGN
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
  }

  .music-track-play {
    color: #ffffff;
    font-size: 21px !important;
  }

  .music-track-row.playing .music-track-name {
    color: #e33b45;
  }

  .artwork-card {
    margin: 10px 0 24px;
    padding: 16px;
    border: 1px solid rgba(213,31,56,0.45);
    border-radius: 12px;
    background: linear-gradient(135deg, #19090d, #111111);
  }

  .artwork-card h3 {
    margin: 0 0 6px;
    color: #ffffff;
    font-size: 16px;
  }

  .artwork-card p {
    margin: 0 0 13px;
    color: #b8adb0;
    font-size: 12px;
  }

  .artwork-link {
    display: inline-block;
    padding: 10px 15px;
    border-radius: 7px;
    background: #d51f38;
    color: #ffffff;
    font-size: 12px;
    font-weight: 800;
    text-decoration: none;
  }

  .artwork-link:hover {
    background: #f02b46;
  }
`;

document.head.appendChild(listStyle);

// FAVORITES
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

// CATEGORY LABEL
function categoryLabel(category) {
  if (category === 'BACHATA') return 'BACHATA';
  if (category === 'BAD_BUNNY_DTMF') {
    return 'Bad Bunny - Debí Tirar Más Fotos';
  }
  if (category === 'DJ_SPIKE_MIXES') return 'DJ SPIKE MIXES';
  return 'DJ SPIKE ENT';
}

// PDF ARTWORK CARD
function renderArtworkCard() {
  const card = document.createElement('article');
  card.className = 'artwork-card';

  const title = document.createElement('h3');
  title.textContent = 'DJ SPIKE ENT Artwork';

  const description = document.createElement('p');
  description.textContent =
    'Open the DJ SPIKE ENT PDF artwork.';

  const link = document.createElement('a');
  link.className = 'artwork-link';
  link.href = artworkURL;
  link.target = '_blank';
  link.rel = 'noopener noreferrer';
  link.textContent = 'Open PDF Artwork';

  card.append(title, description, link);
  musicGrid.appendChild(card);
}

// DISPLAY MUSIC LIBRARY
function renderTracks() {
  musicGrid.innerHTML = '';

  renderArtworkCard();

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
    count.textContent = categoryTracks.length +
      (category.key === 'DJ_SPIKE_MIXES' ? ' MIXES' : ' SONGS');

    musicGrid.appendChild(count);

    categoryTracks.forEach((track, position) => {
      const index = tracks.indexOf(track);

      const row = document.createElement('div');
      row.className = 'music-track-row';

      if (audio.src && audio.src === track.url && !audio.paused) {
        row.classList.add('playing');
      }

      const number = document.createElement('div');
      number.className = 'music-track-number';
      number.textContent = position + 1;

      const info = document.createElement('div');
      info.className = 'music-track-info';

      const title = document.createElement('div');
      title.className = 'music-track-name';
      title.textContent = track.title;

      const artist = document.createElement('div');
      artist.className = 'music-track-artist';
      artist.textContent = category.key === 'DJ_SPIKE_MIXES'
        ? 'PRACTICE SESSIONS'
        : 'DJ SPIKE ENT';

      info.append(title, artist);

      const likeButton = document.createElement('button');
      likeButton.className = 'music-track-like';
      likeButton.type = 'button';
      likeButton.setAttribute('aria-label', 'Favorite song');

      function updateFavoriteDisplay() {
        const liked = getFavorites().includes(track.url);
        likeButton.textContent = liked ? '♥' : '♡';
        likeButton.style.color = liked ? '#e33b45' : '#aaaaaa';
      }

      likeButton.addEventListener('click', () => {
        toggleFavorite(track);
        updateFavoriteDisplay();
      });

      updateFavoriteDisplay();

      const play = document.createElement('button');
      play.className = 'music-track-play';
      play.type = 'button';
      play.textContent = '▶';
      play.setAttribute('aria-label', 'Play song');
      play.addEventListener('click', () => loadTrack(index));

      row.append(number, info, likeButton, play);
      musicGrid.appendChild(row);
    });
  });
}

// LOAD A MUSIC LIBRARY
async function loadLibrary(api, category, label, extensions) {
  try {
    const response = await fetch(api, { cache: 'no-store' });

    if (!response.ok) {
      throw new Error(label + ' library unavailable');
    }

    const data = await response.json();

    if (!Array.isArray(data.tracks)) {
      throw new Error('Invalid music library');
    }

    const loadedTracks = data.tracks
      .filter(track => {
        const trackUrl = track.url || '';
        const trackKey = track.key || trackUrl;

        if (!trackKey) return false;

        const extension = trackKey
          .split('?')[0]
          .split('.')
          .pop()
          .toLowerCase();

        return extensions.includes(extension);
      })
      .map(track => ({
        title: track.title || 'Untitled Track',
        url: track.url,
        category
      }))
      .filter(track => track.url);

    tracks = tracks.filter(track => track.category !== category);
    tracks.push(...loadedTracks);

    renderTracks();

    return loadedTracks.length;
  } catch (error) {
    console.error(label + ' loading error:', error);
    message.textContent = 'Unable to load ' + label + ' music.';
    return 0;
  }
}

// LOAD ALL THREE MUSIC LIBRARIES
async function loadMusicLibraries() {
  message.textContent = 'Loading your music libraries...';

  const results = await Promise.all([
    loadLibrary(BACHATA_API, 'BACHATA', 'Bachata', ['mp3']),
    loadLibrary(
      BAD_BUNNY_API,
      'BAD_BUNNY_DTMF',
      'Bad Bunny',
      ['mp3', 'm4a']
    ),
    loadLibrary(
      DJ_SPIKE_API,
      'DJ_SPIKE_MIXES',
      'DJ SPIKE MIXES',
      ['mp3', 'm4a']
    )
  ]);

  const total = results.reduce((sum, count) => sum + count, 0);

  message.textContent = total
    ? 'Music ready — ' + results[0] + ' Bachata, ' +
      results[1] + ' Bad Bunny and ' +
      results[2] + ' DJ SPIKE mixes loaded'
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

  audio.src = tracks[current].url;
  audio.load();

  trackTitle.textContent = tracks[current].title;
  status.textContent = categoryLabel(tracks[current].category);

  updateMediaSession();
  renderTracks();

  message.textContent = 'Loading mix...';

  audio.play().catch(() => {
    message.textContent = 'Tap play to start listening';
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

// VINYL ROTATION AND PLAYER STATUS
audio.addEventListener('play', () => {
  playButton.textContent = 'Ⅱ';
  message.textContent = 'Now playing';

  if (playerVinyl) {
    playerVinyl.classList.add('is-playing');
  }

  updateMediaSession();
});

audio.addEventListener('pause', () => {
  playButton.textContent = '▶';

  if (playerVinyl) {
    playerVinyl.classList.remove('is-playing');
  }

  if ('mediaSession' in navigator) {
    navigator.mediaSession.playbackState = 'paused';
  }
});

audio.addEventListener('ended', () => {
  if (playerVinyl) {
    playerVinyl.classList.remove('is-playing');
  }

  nextTrack();
});

audio.addEventListener('error', () => {
  if (playerVinyl) {
    playerVinyl.classList.remove('is-playing');
  }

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
    } catch (error) {
      // This action may not be supported by this browser or device.
    }
  }

  setMediaAction('play', () => {
    if (!audio.src) {
      loadTrack(current);
    } else {
      audio.play().catch(() => {});
    }
  });

  setMediaAction('pause', () => {
    audio.pause();
  });

  setMediaAction('nexttrack', nextTrack);
  setMediaAction('previoustrack', previousTrack);
}

// PLAYER CONTROLS
document.getElementById('nextButton').addEventListener('click', nextTrack);
document.getElementById('prevButton').addEventListener('click', previousTrack);

document.getElementById('shuffleButton').addEventListener('click', event => {
  shuffle = !shuffle;
  event.currentTarget.classList.toggle('active', shuffle);
  message.textContent = shuffle ? 'Shuffle on' : 'Shuffle off';
});

// INITIAL DISPLAY
trackTitle.textContent = 'DJ SPIKE ENT';
status.textContent = 'Your music player';

renderTracks();
loadMusicLibraries();

// SERVICE WORKER
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  });
}
