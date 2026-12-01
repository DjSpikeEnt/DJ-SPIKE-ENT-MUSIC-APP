const nav = document.getElementById('nav');
document.getElementById('menuButton').addEventListener('click',()=>nav.classList.toggle('open'));
nav.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>nav.classList.remove('open')));
document.getElementById('year').textContent = new Date().getFullYear();

const audio = document.getElementById('audio');
const playButton = document.getElementById('playButton');
const status = document.getElementById('trackStatus');
const message = document.getElementById('playerMessage');
let tracks = [
  {
    title: "Alma Rota - Dalvin La Melodia X El Blachy - DJ Yulios",
    url: "https://djspikeent-media-api.djdanyspike.workers.dev/media/music/Alma%20Rota%20-%20Dalvin%20La%20Melodia%20X%20El%20Blachy%20-%20DJ%20Yulios%20-%20Bachata%20Guitar%20Aca%20Starter%20%26%20Outro%20-%20138BPM.mp3"
  }
];
let current = 0;
let shuffle = false;
const musicGrid = document.getElementById('musicGrid');


function renderTracks() {
  musicGrid.innerHTML = '';

  tracks.forEach((track, index) => {
    const card = document.createElement('article');
    card.className = 'empty-card';

    const cover = document.createElement('iframe');
    cover.src = 'https://djspikeent-media-api.djdanyspike.workers.dev/media/artwork/Photo.pdf';
    cover.title = 'DJ SPIKE ENT artwork';
    cover.className = 'mix-cover';
    cover.loading = 'lazy';

    const title = document.createElement('h3');
    title.textContent = track.title;

    const likeButton = document.createElement('button');
    likeButton.className = 'like-button';
    likeButton.type = 'button';

    const favorites = JSON.parse(localStorage.getItem('djSpikeFavorites') || '[]');

    if (favorites.includes(track.url)) {
      likeButton.textContent = '❤️';
      likeButton.classList.add('liked');
    } else {
      likeButton.textContent = '♡';
    }

    likeButton.addEventListener('click', () => {
      const saved = JSON.parse(localStorage.getItem('djSpikeFavorites') || '[]');
      const trackIndex = saved.indexOf(track.url);

      if (trackIndex === -1) {
        saved.push(track.url);
        likeButton.textContent = '❤️';
        likeButton.classList.add('liked');
      } else {
        saved.splice(trackIndex, 1);
        likeButton.textContent = '♡';
        likeButton.classList.remove('liked');
      }

      localStorage.setItem('djSpikeFavorites', JSON.stringify(saved));
    });

    const button = document.createElement('button');
    button.className = 'play-button';
    button.textContent = '▶ Play Mix';
    button.type = 'button';
    button.addEventListener('click', () => loadTrack(index));

    card.append(cover, title, likeButton, button);
    musicGrid.appendChild(card);
  });
}


renderTracks();

function loadTrack(index) {
  if (!tracks.length) { message.textContent = 'Music library coming soon'; status.textContent = 'No tracks added yet'; return; }
  current = (index + tracks.length) % tracks.length;
  audio.src = tracks[current].url;
  document.getElementById('trackTitle').textContent = tracks[current].title;
  status.textContent = 'DJ SPIKE ENT mix';
  audio.play().then(()=>playButton.textContent='Ⅱ').catch(()=>{message.textContent='Tap play to start listening';});
}
    const likeButton = document.createElement('button');
    likeButton.className = 'like-button';
    likeButton.textContent = '♡';
    likeButton.type = 'button';

    likeButton.addEventListener('click', () => {
      const favorites = JSON.parse(localStorage.getItem('djSpikeFavorites') || '[]');
      const trackIndex = favorites.indexOf(track.url);

      if (trackIndex === -1) {
        favorites.push(track.url);
        likeButton.textContent = '❤️';
        likeButton.classList.add('liked');
      } else {
        favorites.splice(trackIndex, 1);
        likeButton.textContent = '♡';
        likeButton.classList.remove('liked');
      }

      localStorage.setItem('djSpikeFavorites', JSON.stringify(favorites));
    });

    const savedFavorites = JSON.parse(localStorage.getItem('djSpikeFavorites') || '[]');
    if (savedFavorites.includes(track.url)) {
      likeButton.textContent = '❤️';
      likeButton.classList.add('liked');
    }
playButton.addEventListener('click',()=>{
  if (!tracks.length) { message.textContent='Your mixes will appear here after storage is connected'; return; }
  if (audio.paused) audio.play(); else audio.pause();
});
audio.addEventListener('play',()=>{playButton.textContent='Ⅱ';message.textContent='Now playing';});
audio.addEventListener('pause',()=>{playButton.textContent='▶';});
audio.addEventListener('ended',()=>nextTrack());
function nextTrack(){if(!tracks.length)return;loadTrack(shuffle?Math.floor(Math.random()*tracks.length):current+1);}
document.getElementById('nextButton').addEventListener('click',nextTrack);
document.getElementById('prevButton').addEventListener('click',()=>{if(!tracks.length)return;loadTrack(current-1);});
document.getElementById('shuffleButton').addEventListener('click',e=>{shuffle=!shuffle;e.currentTarget.classList.toggle('active',shuffle);});
if ('serviceWorker' in navigator) window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js').catch(()=>{}));
