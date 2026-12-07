// Site settings + the list of demos. The landing page is built from this file.
// Add a demo with:  node scripts/demos.mjs add ../my_demo.html my-slug "Title" --episode 5
// (or edit by hand: keep it valid JSON between the two markers).
window.SITE = {
  "title": "Hidden Game Mechanics",
  "tagline": "Interactive demos from the videos. Switch each trick off and on and feel the difference yourself.",
  "youtube": ""
};

window.DEMOS = /* DEMOS:START */ [
  {
    "slug": "game-feel",
    "episode": 1,
    "title": "Game Feel: 3 Invisible Cheats",
    "blurb": "Coyote time, input buffering and forgiving hitboxes: the grace windows that make platformers feel fair.",
    "tags": [
      "Coyote time",
      "Input buffering",
      "Hitboxes"
    ],
    "accent": "#22d3ee",
    "source": "game_feel_explainer_studio.html",
    "video": ""
  },
  {
    "slug": "camera-tricks",
    "episode": 2,
    "title": "Camera Tricks",
    "blurb": "Deadzone, smooth damping and look-ahead: why some 2D cameras feel calm and others make you dizzy.",
    "tags": [
      "Deadzone",
      "Smooth damping",
      "Look-ahead"
    ],
    "accent": "#a78bfa",
    "source": "camera_tricks_explainer_studio_episode_2.html",
    "video": ""
  },
  {
    "slug": "fake-randomness",
    "episode": 3,
    "title": "Fake Randomness",
    "blurb": "Pseudo-random distribution, pity timers and shuffle bags: how games bend the dice so luck never feels unfair.",
    "tags": [
      "PRD",
      "Pity timers",
      "Shuffle bags"
    ],
    "accent": "#fbbf24",
    "source": "rng_pity_timers_explainer_studio_episode_3.html",
    "video": ""
  },
  {
    "slug": "combat-juice",
    "episode": 4,
    "title": "Combat Juice",
    "blurb": "Hitstop, directional screen kick and anticipation: the tiny tricks that make every hit feel heavy.",
    "tags": [
      "Hitstop",
      "Screen kick",
      "Anticipation"
    ],
    "accent": "#f472b6",
    "source": "combat_juice_explainer_studio_episode_4.html",
    "video": ""
  },
  {
    "slug": "ranking-lab",
    "episode": null,
    "title": "Ranking Lab: One Game, Two Scores",
    "blurb": "Player ratings and expert ratings answer different questions about the same game.",
    "tags": [
      "Review scores",
      "Player vs critic"
    ],
    "accent": "#34d399",
    "source": "player_vs_expert_scores_studio.html",
    "video": "",
    "enabled": false
  }
] /* DEMOS:END */;
