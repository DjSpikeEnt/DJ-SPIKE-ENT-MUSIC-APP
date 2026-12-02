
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

const BACHATA_API =
  'https://djspikeent-media-api.djdanyspike.workers.dev/list/bachata';

const artworkURL =
  'https://djspikeent-media-api.djdanyspike.workers.dev/media/artwork/Photo.pdf';

let tracks = [
  {
    title: 'Alma Rota - Dalvin La Melodia X El Blachy - DJ Yulios',
    url: 'https://djspikeent-media-api.djdanyspike.workers.dev/media/music/Alma%20Rota%20-%20Dalvin%20La%20Melodia%20X%20El%20Blachy%20-%20DJ%20Yulios%20-%20Bachata%20Guitar%20Aca%20Starter%20%26%20Outro%20-%20138BPM.mp3',
    category: 'FEATURED'
  }
];

let current = 0;
let shuffle = false;

// FAVORITES STORAGE
function getFavorites() {
  try {
    return JSON.parse(localStorage.getItem('djSpikeFavorites') || '[]');
  } catch (error) {
    return [];
  }
}

// IPHONE LOCK SCREEN INFORMATION
function updateMediaSession() {
  if (!('mediaSession' in navigator)) return;

  const track = tracks[current];
  if (!track) return;

  if ('MediaMetadata' in window) {
    navigator.mediaSession.metadata = new MediaMetadata({
      title: track.title,
      artist: 'DJ SPIKE ENT',
      album: track.category === 'BACHATA'
        ? 'BACHATA COLLECTION'
        : 'DJ SPIKE ENT MIXES'
    });
  }

  navigator.mediaSession.playbackState =
    audio.paused ? 'paused' : 'playing';
}

// UPDATE LOCK SCREEN TRACK PROGRESS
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

// DISPLAY MUSIC LIBRARY
function renderTracks() {
  musicGrid.innerHTML = '';

  const categories = [
    {
      name: 'FEATURED MIXES',
      tracks: tracks.filter(track => track.category === 'FEATURED')
    },
    {
      name: 'BACHATA',
      tracks: tracks.filter(track => track.category === 'BACHATA')
    }
  ];

  categories.forEach(category => {
    if (!category.tracks.length) return;

    const heading = document.createElement('h2');
    heading.className = 'music-category-title';
    heading.textContent =
      category.name +
      (category.name === 'BACHATA'
        ? ' — ' + category.tracks.length + ' TRACKS'
        : '');

    musicGrid.appendChild(heading);

    category.tracks.forEach(track => {
      const index = tracks.indexOf(track);

      const card = document.createElement('article');
      card.className = 'empty-card';

      if (track.category === 'FEATURED') {
        const cover = document.createElement('iframe');
        cover.src = artworkURL;
        cover.title = 'DJ SPIKE ENT artwork';
        cover.className = 'mix-cover';
        cover.loading = 'lazy';
        card.appendChild(cover);
      } else {
        const cover = document.createElement('div');
        cover.className = 'mix-cover bachata-cover';
        cover.textContent = 'DJ SPIKE ENT • BACHATA';
        card.appendChild(cover);
      }

      const title = document.createElement('h3');
      title.textContent = track.title;

      const likeButton = document.createElement('button');
      likeButton.className = 'like-button';
      likeButton.type = 'button';

      function updateFavoriteDisplay() {
        const favorites = getFavorites();
        const liked = favorites.includes(track.url);

        likeButton.textContent = liked ? '❤️' : '♡';
        likeButton.classList.toggle('liked', liked);
      }

      likeButton.addEventListener('click', () => {
        const favorites = getFavorites();
        const trackIndex = favorites.indexOf(track.url);

        if (trackIndex === -1) {
          favorites.push(track.url);
        } else {
          favorites.splice(trackIndex, 1);
        }

        localStorage.setItem(
          'djSpikeFavorites',
          JSON.stringify(favorites)
        );

        updateFavoriteDisplay();
      });

      updateFavoriteDisplay();

      const button = document.createElement('button');
      button.className = 'play-button';
      button.textContent = '▶ Play Mix';
      button.type = 'button';

      button.addEventListener('click', () => {
        loadTrack(index);
      });

      card.append(title, likeButton, button);
      musicGrid.appendChild(card);
    });
  });
}

// LOAD BACHATA MUSIC FROM CLOUDFLARE
async function loadBachataLibrary() {
  message.textContent = 'Loading Bachata music...';

  try {
    const response = await fetch(BACHATA_API);

    if (!response.ok) {
      throw new Error('Bachata library unavailable');
    }

    const data = await response.json();

    if (!Array.isArray(data.tracks)) {
      throw new Error('Invalid music library');
    }

    const bachataTracks = data.tracks.map(track => ({
      title: track.title,
      url: track.url,
      category: 'BACHATA'
    }));

    tracks = tracks.filter(track => track.category !== 'BACHATA');
    tracks.push(...bachataTracks);

    renderTracks();

    message.textContent =
      'Bachata library loaded — ' + bachataTracks.length + ' tracks ready';

  } catch (error) {
    message.textContent = 'Unable to load Bachata library. Please try again.';
  }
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
  trackTitle.textContent = tracks[current].title;

  status.textContent =
    tracks[current].category === 'BACHATA'
      ? 'DJ SPIKE ENT • BACHATA'
      : 'DJ SPIKE ENT mix';

  updateMediaSession();
  message.textContent = 'Loading mix...';

  audio.play().catch(() => {
    message.textContent = 'Tap play to start listening';
  });
}

// MAIN PLAY / PAUSE BUTTON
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

// PLAYER STATUS
audio.addEventListener('play', () => {
  playButton.textContent = 'Ⅱ';
  message.textContent = 'Now playing';

  if ('mediaSession' in navigator) {
    navigator.mediaSession.playbackState = 'playing';
  }
});

audio.addEventListener('pause', () => {
  playButton.textContent = '▶';

  if ('mediaSession' in navigator) {
    navigator.mediaSession.playbackState = 'paused';
  }
});

audio.addEventListener('ended', () => {
  nextTrack();
});

audio.addEventListener('error', () => {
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

// IPHONE LOCK SCREEN BUTTON ACTIONS
if ('mediaSession' in navigator) {
  try {
    navigator.mediaSession.setActionHandler('play', () => {
      if (!audio.src) {
        loadTrack(current);
      } else {
        audio.play().catch(() => {});
      }
    });

    navigator.mediaSession.setActionHandler('pause', () => {
      audio.pause();
    });

    navigator.mediaSession.setActionHandler('nexttrack', () => {
      nextTrack();
    });

    navigator.mediaSession.setActionHandler('previoustrack', () => {
      previousTrack();
    });
  } catch (error) {}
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
trackTitle.textContent = tracks[0].title;
status.textContent = 'DJ SPIKE ENT mix';

renderTracks();
loadBachataLibrary();

// SERVICE WORKER
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  });
}
