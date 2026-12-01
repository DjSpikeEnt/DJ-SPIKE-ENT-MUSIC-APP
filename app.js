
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

let tracks = [
  {
    title: 'Alma Rota - Dalvin La Melodia X El Blachy - DJ Yulios',
    url: 'https://djspikeent-media-api.djdanyspike.workers.dev/media/music/Alma%20Rota%20-%20Dalvin%20La%20Melodia%20X%20El%20Blachy%20-%20DJ%20Yulios%20-%20Bachata%20Guitar%20Aca%20Starter%20%26%20Outro%20-%20138BPM.mp3'
  }
];

let current = 0;
let shuffle = false;

const artworkURL =
  'https://djspikeent-media-api.djdanyspike.workers.dev/media/artwork/Photo.pdf';

// FAVORITES STORAGE
function getFavorites() {
  try {
    return JSON.parse(localStorage.getItem('djSpikeFavorites') || '[]');
  } catch (error) {
    return [];
  }
}

// DISPLAY MUSIC LIBRARY
function renderTracks() {
  musicGrid.innerHTML = '';

  tracks.forEach((track, index) => {
    const card = document.createElement('article');
    card.className = 'empty-card';

    const cover = document.createElement('iframe');
    cover.src = artworkURL;
    cover.title = 'DJ SPIKE ENT artwork';
    cover.className = 'mix-cover';
    cover.loading = 'lazy';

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

      localStorage.setItem('djSpikeFavorites', JSON.stringify(favorites));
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

    card.append(cover, title, likeButton, button);
    musicGrid.appendChild(card);
  });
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
  status.textContent = 'DJ SPIKE ENT mix';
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
});

audio.addEventListener('pause', () => {
  playButton.textContent = '▶';
});

audio.addEventListener('ended', () => {
  nextTrack();
});

audio.addEventListener('error', () => {
  message.textContent = 'Unable to load this mix';
});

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

// PLAYER CONTROLS
document.getElementById('nextButton').addEventListener('click', nextTrack);

document.getElementById('prevButton').addEventListener('click', previousTrack);

document.getElementById('shuffleButton').addEventListener('click', event => {
  shuffle = !shuffle;
  event.currentTarget.classList.toggle('active', shuffle);
  message.textContent = shuffle ? 'Shuffle on' : 'Shuffle off';
});

// INITIAL DISPLAY
trackTitle.textContent = tracks.length ? tracks[0].title : 'No mixes available';
status.textContent = tracks.length ? 'DJ SPIKE ENT mix' : 'Music library coming soon';

renderTracks();

// SERVICE WORKER
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  });
}
