/**
 * Act III film slot. Owns the <video>, its sources and playback; the journey
 * owns where the frame sits on screen (entry push / exit dock).
 *
 * Playback adapters
 *   scrub — journey progress → currentTime. Down = forward, up = rewind,
 *           stop = freeze. The exit frame is guaranteed on screen at exit.
 *   play  — plays in real time once entered; pauses when left.
 */
export class FilmSlot {
  /**
   * @param {HTMLElement} root   [data-film]
   * @param {object} config      data/film.js FILM
   * @param {{mobile: boolean}} env
   */
  constructor(root, config, { mobile }) {
    this.root = root;
    this.config = config;
    this.video = root.querySelector('[data-film-video]');
    this.first = root.querySelector('[data-film-first]');
    this.last = root.querySelector('[data-film-last]');
    this.frame = root.querySelector('[data-film-frame]');
    this.note = root.querySelector('[data-film-note]');
    this.sources = config.sources[config.status === 'ready' ? 'ready' : 'pending'];
    this.mobile = mobile;
    this.loaded = false;
    this.duration = config.durationSeconds;
    this.target = 0;
    this.playing = false;

    this.first.src = this.sources.firstFrame;
    this.last.src = this.sources.lastFrame;
    this.video.poster = this.sources.lastFrame;
    if (config.status !== 'ready' && this.note) {
      this.note.hidden = false;
      this.note.textContent = 'Development plate. Not campaign footage.';
    }
  }

  /** false when the film is pending and configured to collapse Act III. */
  get enabled() {
    return this.config.status === 'ready' || this.config.whenPending === 'slate';
  }

  get mode() {
    return this.config.playback;
  }

  get lastFrameSrc() {
    return this.sources.lastFrame;
  }

  preload() {
    if (this.loaded) return;
    this.loaded = true;
    const set = this.mobile ? this.sources.mobile : this.sources.desktop;
    for (const [type, src] of [['video/webm', set.webm], ['video/mp4', set.mp4]]) {
      if (!src) continue;
      const s = document.createElement('source');
      s.src = src;
      s.type = type;
      this.video.append(s);
    }
    this.video.preload = 'auto';
    this.video.load();
    this.video.addEventListener('loadedmetadata', () => {
      if (Number.isFinite(this.video.duration)) this.duration = this.video.duration;
    }, { once: true });
    this.video.addEventListener('seeked', () => this.#seek());
  }

  /** 0 = first frame, 1 = last frame. Scrub adapter. */
  scrub(t) {
    this.target = Math.min(1, Math.max(0, t)) * Math.max(0, this.duration - 0.04);
    this.#seek();
  }

  #seek() {
    const v = this.video;
    if (v.readyState < 1 || v.seeking) return;
    if (Math.abs(v.currentTime - this.target) < 1 / 48) return;
    if (typeof v.fastSeek === 'function' && Math.abs(v.currentTime - this.target) > 1.5) v.fastSeek(this.target);
    else v.currentTime = this.target;
  }

  /** Play adapter: called when the film act becomes active / inactive. */
  setActive(active) {
    if (this.mode !== 'play' || active === this.playing) return;
    this.playing = active;
    if (active) this.video.play().catch(() => {});
    else this.video.pause();
  }

  /** Which layer is visible: 'first' (entry), 'video' (film), 'last' (exit). */
  show(layer) {
    if (this.layer === layer) return;
    this.layer = layer;
    this.root.dataset.layer = layer;
  }

  /** Reduced motion / no scroll-driven journey: poster + user-initiated play. */
  renderStatic() {
    this.show('first');
    this.root.classList.add('film--static');
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'film__play ui';
    btn.textContent = this.config.status === 'ready' ? 'Play the film' : 'Play development plate';
    btn.addEventListener('click', () => {
      this.preload();
      this.show('video');
      this.video.controls = true;
      this.video.play().catch(() => {});
      btn.remove();
    });
    this.frame.append(btn);
  }
}
