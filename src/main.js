import { searchMusic, fetchTrends, fetchForYou, fetchByTag } from './api.js';
import { MusicPlayer } from './player.js';
import './toast.css';
import './card-fav.css';
import './responsive.css';

// Elements
const trendingGrid = document.getElementById('trending-grid');
const forYouGrid = document.getElementById('foryou-grid');
const playerImg = document.getElementById('player-img');
const playerTitle = document.getElementById('player-title');
const playerArtist = document.getElementById('player-artist');
const playPauseBtn = document.getElementById('play-pause-btn');
const playIcon = document.getElementById('play-icon');
const prevBtn = document.getElementById('prev-btn');
const nextBtn = document.getElementById('next-btn');
const progressBar = document.querySelector('.player-controls-container .progress-bar');
const progress = document.getElementById('progress');
const currentTimeEl = document.getElementById('current-time');
const totalTimeEl = document.getElementById('total-time');
const volumeBar = document.querySelector('.player-volume .progress-bar');
const volumeProgress = document.querySelector('.player-volume .progress');
const volumeIcon = document.querySelector('.player-volume span');
const bannerPlayBtn = document.querySelector('.banner .play-btn');
const searchInput = document.querySelector('.search-bar input');

const section1Title = document.querySelector('.section-header h2');
const secondSectionDisplay = document.querySelectorAll('.section')[1];

let allTracks = [];

if (trendingGrid) {
  const player = new MusicPlayer();
  
  // Drag states
  let isDraggingProgress = false;
  let isDraggingVolume = false;

  // --- TOAST NOTIFICATIONS ---
  function showToast(msg) {
    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.textContent = msg;
    document.body.appendChild(toast);
    // Request an animation frame for smoother transit
    requestAnimationFrame(() => {
        setTimeout(() => toast.classList.add('show'), 10);
    });
    setTimeout(() => {
      toast.classList.remove('show');
      setTimeout(() => toast.remove(), 300);
    }, 3000);
  }

  function formatTime(seconds) {
    if (isNaN(seconds) || !isFinite(seconds)) return "0:00";
    const m = Math.floor(seconds / 60);
    const s = Math.floor(seconds % 60);
    return `${m}:${s.toString().padStart(2, '0')}`;
  }

  // --- FAVORITES LOGIC ---
  const favBtn = document.querySelector('.player-info > button');
  let favorites = JSON.parse(localStorage.getItem('vibrax_favorites')) || [];

  function saveFavorites() {
    localStorage.setItem('vibrax_favorites', JSON.stringify(favorites));
  }

  function isFavorite(id) {
    return favorites.some(t => t.id === id);
  }

  function toggleFavorite(track) {
    if (!track) return;
    if (isFavorite(track.id)) {
      favorites = favorites.filter(t => t.id !== track.id);
      showToast('Eliminado de Favoritos');
    } else {
      favorites.push(track);
      showToast('Añadido a Favoritos ❤️');
    }
    saveFavorites();
    updateFavIcon(track);
  }

  function updateFavIcon(track) {
    if (!track) return;
    const icon = favBtn.querySelector('span');
    icon.textContent = isFavorite(track.id) ? 'favorite' : 'favorite_border';
    icon.style.color = isFavorite(track.id) ? 'var(--accent-pink)' : '';
  }

  favBtn.addEventListener('click', () => {
    toggleFavorite(player.currentTrack);
  });

  player.onUpdate = (state) => {
    if (state.track) {
      playerTitle.textContent = state.track.title;
      playerArtist.textContent = state.track.artist;
      playerImg.style.backgroundImage = `url(${state.track.cover})`;
      playerImg.classList.remove('skeleton');
      updateFavIcon(state.track);

      // --- GUARDAR PROGRESO NATIVO ---
      localStorage.setItem('vibrax_last_track', JSON.stringify(state.track));
    }

    playIcon.textContent = state.isPlaying ? 'pause' : 'play_arrow';
    currentTimeEl.textContent = formatTime(state.currentTime);
    totalTimeEl.textContent = formatTime(state.duration);
    
    if (state.currentTime > 0) {
        localStorage.setItem('vibrax_last_time', state.currentTime);
    }
    
    if (!isDraggingProgress) {
        const percent = state.duration ? (state.currentTime / state.duration) * 100 : 0;
        progress.style.width = `${percent}%`;
    }
  };

  function createCard(track) {
    const card = document.createElement('div');
    card.className = 'card';
    
    const isFav = isFavorite(track.id);
    const heartIcon = isFav ? 'favorite' : 'favorite_border';
    const heartColor = isFav ? 'var(--accent-pink)' : 'white';

    card.innerHTML = `
      <div class="card-img-container">
        <img src="${track.cover}" class="card-img" alt="${track.title}" loading="lazy">
        <button class="card-fav-btn" style="color: ${heartColor}" title="Añadir a Favoritos"><span class="material-icons-round">${heartIcon}</span></button>
        <button class="card-play-btn"><span class="material-icons-round">play_arrow</span></button>
      </div>
      <h3 title="${track.title}">${track.title}</h3>
      <p title="${track.artist}">${track.artist}</p>
    `;

    const favCardBtn = card.querySelector('.card-fav-btn');
    favCardBtn.addEventListener('click', (e) => {
        e.stopPropagation(); 
        toggleFavorite(track);
        
        // Update this specific card's UI dynamically
        const newIsFav = isFavorite(track.id);
        favCardBtn.style.color = newIsFav ? 'var(--accent-pink)' : 'white';
        favCardBtn.querySelector('span').textContent = newIsFav ? 'favorite' : 'favorite_border';
    });

    card.querySelector('.card-play-btn').addEventListener('click', (e) => {
      e.stopPropagation();
      player.playTrack(track);
    });
    
    card.addEventListener('click', () => {
      player.playTrack(track);
    });
    return card;
  }

  function showSkeletons(grid, count) {
      grid.innerHTML = '<div class="skeleton-card"></div>'.repeat(count);
  }

  async function loadInitialData() {
      if (secondSectionDisplay) secondSectionDisplay.style.display = 'block';
      section1Title.textContent = 'Tendencias Mundiales';
      showSkeletons(trendingGrid, 6);
      showSkeletons(forYouGrid, 6);

      try {
        const [trends, foryou] = await Promise.all([
          fetchTrends(),
          fetchForYou()
        ]);
        
        allTracks = [...trends, ...foryou];
        player.setPlaylist(allTracks);

        trendingGrid.innerHTML = '';
        trends.forEach(t => trendingGrid.appendChild(createCard(t)));
        
        forYouGrid.innerHTML = '';
        foryou.forEach(t => forYouGrid.appendChild(createCard(t)));

        if (allTracks.length > 0 && !player.currentTrack) {
           bannerPlayBtn.onclick = () => player.playTrack(allTracks[0]);
        }
      } catch(e) {
          console.error(e);
      }
  }

  async function loadSingleSection(title, fetcher) {
      if (secondSectionDisplay) secondSectionDisplay.style.display = 'none';
      section1Title.textContent = title;
      showSkeletons(trendingGrid, 12);
      
      try {
          const results = await fetcher();
          allTracks = results;
          player.setPlaylist(allTracks);
          
          trendingGrid.innerHTML = '';
          if (results.length === 0) {
              trendingGrid.innerHTML = '<p style="color:var(--text-secondary); grid-column:1/-1; padding:2rem 0;">No se encontraron canciones en esta sección.</p>';
          } else {
              results.forEach(t => trendingGrid.appendChild(createCard(t)));
          }
      } catch(e) { console.error(e); }
  }

  // --- RESTAURATION SYSTEM (PRO PROGRESS SAVER) ---
  function restoreProgress() {
      try {
          const savedTrack = JSON.parse(localStorage.getItem('vibrax_last_track'));
          const savedTime = localStorage.getItem('vibrax_last_time');
          
          if (savedTrack && savedTrack.id) {
             player.currentTrack = savedTrack;
             player.audio.src = savedTrack.audio;
             
             if(savedTime) {
                 player.audio.addEventListener('loadedmetadata', () => {
                     player.audio.currentTime = parseFloat(savedTime);
                 }, { once: true });
             }
             
             player.onUpdate({ track: savedTrack, isPlaying: false, currentTime: savedTime ? parseFloat(savedTime) : 0, duration: 30 });
             player.setPlaylist([savedTrack]);
             setTimeout(() => showToast('Sesión anterior restaurada'), 500);
          }
      } catch(e) { console.error("Restore failed:", e) }
  }

  // --- KEYBOARD SHORTCUTS ---
  document.addEventListener('keydown', (e) => {
      if (document.activeElement.tagName === 'INPUT') return;
      
      if (e.code === 'Space') {
          e.preventDefault();
          player.togglePlay();
          showToast(player.isPlaying ? 'Reproduciendo ▶' : 'En Pausa ⏸');
      } else if (e.code === 'ArrowRight') {
          player.next();
      } else if (e.code === 'ArrowLeft') {
          player.prev();
      } else if (e.code === 'KeyM') {
          volumeIcon.click();
      }
  });

  // --- MUTE BUTTON ---
  let isMuted = false;
  let previousVolume = 1;
  volumeIcon.style.cursor = 'pointer';
  volumeIcon.title = "Silenciar (M)";
  volumeIcon.addEventListener('click', () => {
      if (isMuted) {
          player.setVolume(previousVolume);
          volumeProgress.style.width = `${previousVolume * 100}%`;
          volumeIcon.textContent = 'volume_up';
          isMuted = false;
          showToast('Sonido activado 🔊');
      } else {
          previousVolume = player.audio.volume || 1;
          player.setVolume(0);
          volumeProgress.style.width = `0%`;
          volumeIcon.textContent = 'volume_off';
          isMuted = true;
          showToast('Mix Silenciado 🔇');
      }
  });

  // --- NODE NAVIGATION ---
  const navItems = document.querySelectorAll('.sidebar-nav li');
  const playlistItems = document.querySelectorAll('.sidebar-playlists li');

  function setActive(node) {
      document.querySelectorAll('.sidebar li').forEach(l => l.classList.remove('active'));
      node.classList.add('active');
  }

  navItems[0].addEventListener('click', () => { setActive(navItems[0]); loadInitialData(); });
  navItems[1].addEventListener('click', () => { setActive(navItems[1]); loadSingleSection("Explorando Música Electrónica", () => fetchByTag('electronic', 18)); });
  navItems[2].addEventListener('click', () => { setActive(navItems[2]); loadSingleSection("Tu Biblioteca Personal", async () => favorites); });
  navItems[3].addEventListener('click', () => { setActive(navItems[3]); loadSingleSection("Tus Canciones Favoritas", async () => favorites); });

  playlistItems[0].addEventListener('click', () => { setActive(playlistItems[0]); loadSingleSection("Playlist: Modo Nocturno", () => fetchByTag('chill', 18)); });
  playlistItems[1].addEventListener('click', () => { setActive(playlistItems[1]); loadSingleSection("Playlist: Hits Mundiales", () => fetchByTag('pop', 18)); });
  playlistItems[2].addEventListener('click', () => { setActive(playlistItems[2]); loadSingleSection("Playlist: Rock Clásico", () => fetchByTag('rock', 18)); });

  // --- SEARCH BAR ---
  let searchTimeout;
  if(searchInput) {
      searchInput.addEventListener('input', (e) => {
          clearTimeout(searchTimeout);
          const query = e.target.value.trim();
          
          searchTimeout = setTimeout(() => {
              if (!query) {
                 navItems[0].click();
                 return;
              }
              document.querySelectorAll('.sidebar li').forEach(l => l.classList.remove('active'));
              loadSingleSection(`Resultados de "${query}"`, () => searchMusic(query, 18));
          }, 500);
      });
  }

  // --- Core Player Controls ---
  playPauseBtn.addEventListener('click', () => player.togglePlay());
  nextBtn.addEventListener('click', () => player.next());
  prevBtn.addEventListener('click', () => player.prev());

  // --- DRAG LOGIC EXTENSION ---
  function updateProgress(e) {
    const rect = progressBar.getBoundingClientRect();
    let percent = (e.clientX - rect.left) / rect.width;
    percent = Math.max(0, Math.min(1, percent));
    progress.style.width = `${percent * 100}%`;
    player.seek(percent);
  }

  progressBar.addEventListener('mousedown', (e) => {
    isDraggingProgress = true;
    updateProgress(e);
  });
  
  function updateVolume(e) {
    const rect = volumeBar.getBoundingClientRect();
    let percent = (e.clientX - rect.left) / rect.width;
    percent = Math.max(0, Math.min(1, percent));
    volumeProgress.style.width = `${percent * 100}%`;
    player.setVolume(percent);
    
    // Auto unmute if dragged above 0 while muted
    if (isMuted && percent > 0) {
       isMuted = false;
       volumeIcon.textContent = 'volume_up';
    } else if (!isMuted && percent === 0) {
       isMuted = true;
       volumeIcon.textContent = 'volume_off';
    }
  }

  volumeBar.addEventListener('mousedown', (e) => {
    isDraggingVolume = true;
    updateVolume(e);
  });

  document.addEventListener('mousemove', (e) => {
    if (isDraggingProgress) updateProgress(e);
    if (isDraggingVolume) updateVolume(e);
  });

  document.addEventListener('mouseup', () => {
    isDraggingProgress = false;
    isDraggingVolume = false;
  });

  // Init application state
  restoreProgress();
  loadInitialData();
}
