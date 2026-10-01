/**
 * Act III — the campaign film slot.
 *
 * The real campaign film does not exist yet (docs/FILM-TREATMENT.md). Until it
 * does, `status` stays 'pending' and the slot plays a development plate: a
 * timecoded slate that is obviously not footage. It exists only so the entry
 * and exit mechanics can be tested at real duration.
 *
 * To drop in the real film, see docs/FILM-INTEGRATION.md. Nothing else in the
 * homepage needs to change.
 */
export const FILM = {
  status: 'pending', // 'pending' | 'ready'

  /* Shown in the slot while pending. 'slate' keeps the act in the journey so
     timing can be judged; 'collapse' removes Act III entirely (launch without
     film). */
  whenPending: 'slate',

  durationSeconds: 22,

  /* 'scrub' — scroll position drives currentTime; guarantees the exit frame is
     on screen when the shop arrives (docs/PHASE-2-NOTES in OPEN-DECISIONS).
     'play'  — plays in real time once the entry completes; scroll continues
     the exit. */
  playback: 'scrub',

  /* Entry match-cut mechanism — NOT decided (FILM-TREATMENT options A/B).
     Both are implemented; override per visit with ?entry=push|object. */
  entry: {
    mechanism: 'push', // 'push' | 'object'
    /* 'object' mechanism: this world object approaches and fills the frame. */
    object: 'knob-large',
  },

  /* Exit: the final frame pulls back and docks into the first shop frame.
     Geometry only — not a locked creative ending. */
  exit: {
    mechanism: 'dock', // 'dock' | 'cut'
    /* The sequence hold is Flute Boston. It has no catalogue handle, so this
       stays null and the shop copy is marked provisional. Not knob-bag-large. */
    productId: null,
    prepareAt: 0.08,
    pullbackStart: 0.14,
    alignAt: 0.82,
    handoffAt: 0.96,
    minimumFrame: { width: 24, height: 24 },
    opacity: 1,
  },

  /* Pending is a development plate (scripts/make-dev-plate.sh), role
     development-placeholder. It is not campaign footage.
     Ready paths are reserved filenames for a future encode (FILM-INTEGRATION).
     `present` stays false until those files exist. Do not point them at the
     slate or at docs/v5-journey.mp4. The campaign record is data/campaign.js.
     The scroll sequence is the development prototype of the 22s structure.
     It is not an mp4. Exit productId stays null until Flute Boston is in the catalogue. */
  sources: {
    pending: {
      role: 'development-placeholder',
      desktop: { mp4: '/assets/film/dev/plate-16x9.mp4' },
      mobile: { mp4: '/assets/film/dev/plate-9x16.mp4' },
      poster: '/assets/film/dev/plate-poster.webp',
      firstFrame: '/assets/film/dev/plate-first.webp',
      lastFrame: '/assets/film/dev/plate-last.webp',
    },
    ready: {
      role: 'real-campaign',
      present: false,
      desktop: { mp4: '/assets/film/campaign-16x9.mp4', webm: '/assets/film/campaign-16x9.webm' },
      mobile: { mp4: '/assets/film/campaign-9x16.mp4', webm: '/assets/film/campaign-9x16.webm' },
      poster: '/assets/film/campaign-poster.webp',
      firstFrame: '/assets/film/campaign-first.webp',
      lastFrame: '/assets/film/campaign-last.webp',
    },
  },

  /* Sound policy: silent on site by default (FILM-TREATMENT — confirm). */
  audio: false,
};
