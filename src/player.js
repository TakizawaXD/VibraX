export class MusicPlayer {
  constructor() {
    this.audio = new Audio();
    this.currentTrack = null;
    this.isPlaying = false;
    this.playlist = [];
    this.currentIndex = -1;
    this.onUpdate = null;
    
    this.audio.addEventListener('timeupdate', () => this.notifyUpdate());
    this.audio.addEventListener('ended', () => this.next());
    this.audio.addEventListener('play', () => { this.isPlaying = true; this.notifyUpdate(); });
    this.audio.addEventListener('pause', () => { this.isPlaying = false; this.notifyUpdate(); });
    this.audio.addEventListener('loadedmetadata', () => this.notifyUpdate());
  }

  setPlaylist(tracks) {
    this.playlist = tracks;
  }

  playTrack(track) {
    this.currentTrack = track;
    this.currentIndex = this.playlist.findIndex(t => t.id === track.id);
    this.audio.src = track.audio;
    this.audio.play().catch(e => console.error("Audio playback failed:", e));
  }

  togglePlay() {
    if (!this.currentTrack) {
        if (this.playlist.length > 0) this.playTrack(this.playlist[0]);
        return;
    }
    if (this.isPlaying) {
      this.audio.pause();
    } else {
      this.audio.play().catch(e => console.error(e));
    }
  }

  next() {
    if (this.playlist.length === 0) return;
    this.currentIndex = (this.currentIndex + 1) % this.playlist.length;
    this.playTrack(this.playlist[this.currentIndex]);
  }

  prev() {
    if (this.playlist.length === 0) return;
    this.currentIndex = (this.currentIndex - 1 + this.playlist.length) % this.playlist.length;
    this.playTrack(this.playlist[this.currentIndex]);
  }

  setVolume(val) {
    this.audio.volume = Math.max(0, Math.min(1, val));
  }

  seek(percent) {
    if (this.audio.duration) {
      this.audio.currentTime = this.audio.duration * percent;
    }
  }

  notifyUpdate() {
    if (this.onUpdate) {
      this.onUpdate({
        track: this.currentTrack,
        isPlaying: this.isPlaying,
        currentTime: this.audio.currentTime,
        duration: this.audio.duration || 0
      });
    }
  }
}
