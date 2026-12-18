/* "What's new" in the room (beside the ZJ logo). Newest FIRST; the first entry is the current version.
   When to add or edit an entry: see AGENTS.md. Plain, short words; no technical names.
   Tags: new, visual, upgrade, fix. "image" is optional (a screenshot in version/). */
window.WHATS_NEW = [
  {
    version: '2.4', title: 'Season update', date: 'Dec 18, 2026', image: 'version/v2.4.webp',
    summary: 'A little Christmas glow joins the room.',
    items: [
      ['new', 'Tap the lamp to switch between the classic room and Christmas room'],
      ['visual', 'A snowy desk, tree lights, and holiday details join the room'],
      ['new', 'A short festive sound plays during the change']
    ]
  },
  {
    version: '2.3', title: 'Tarot 3D environment', date: 'Dec 4, 2026',
    summary: 'Tarot opens on a candlelit 3D table.',
    items: [
      ['new', 'A 3D environment for Tarot replaces the old flat layout'],
      ['visual', 'Choose Light or Full graphics; Light is the default']
    ],
    subversions: [
      {
        version: '2.3.2', title: 'Smoother play & motion', date: 'Dec 15, 2026',
        summary: 'Handheld portrait play on phones, soft object hover glow, and smoother cross-room feel.',
        items: [
          ['upgrade', 'Unlocked portrait play on phones with touch panning, taller translucent menus, and bigger tap targets'],
          ['visual', 'Soft outer glow on desk objects and gentle inner glow on screen, rack, contact, and tarot'],
          ['new', 'Game-style inspect labels, dock scroll arrows, and subtle UI sounds'],
          ['upgrade', 'Daily tarot readings, radio track memory, and classic pet pats now carry across pages']
        ]
      },
      {
        version: '2.3.1', title: 'Better cropped layer room', date: 'Dec 11, 2026',
        summary: 'Higher-resolution desk artwork with new layered details and animated mug steam.',
        items: [
          ['visual', 'New high-resolution desk artwork with sharper depth layers'],
          ['new', 'Added hanging ivy plant and layered keyboard'],
          ['upgrade', 'Animated rising steam wisps over the mug']
        ]
      }
    ]
  },
  {
    version: '2.2', title: 'The cozy room', date: 'Nov 15 – Dec 3, 2026', image: 'version/v2.2.webp',
    summary: 'The site becomes a room you can explore, and Lumie finds her voice.',
    items: [
      ['new', 'A cozy desk room, with a switch to the classic site'],
      ['new', 'Radio with original tracks'],
      ['new', 'Lumie speaks, and you can talk to her'],
      ['new', 'Tarot readings with voice'],
      ['upgrade', 'Bigger gallery that loads faster']
    ],
    subversions: [{
      version: '2.2.1', title: 'Performance & voice optimization', date: 'Nov 28 – Dec 3, 2026',
      summary: 'Voice synthesis optimization, tarot audio fixes, and What\'s new window.',
      items: [
        ['upgrade', 'Optimized voice pipeline & audio playback reliability'],
        ['fix', 'Tarot voice reading now works'],
        ['new', 'This What\'s new list added beside the logo']
      ]
    }]
  },
  {
    version: '2.1', title: 'Tarot arrives', date: 'Nov 9 – 11, 2026', image: 'version/v2.1.webp',
    summary: 'Draw your cards and ask the hub.',
    items: [
      ['new', 'Tarot reading game with its own card art and sounds'],
      ['new', 'Ask bar with quick answers'],
      ['upgrade', 'Better gallery filters and phone layout']
    ]
  },
  {
    version: '2.0', title: 'The rebuild', date: 'Sep 18 – Nov 8, 2026', image: 'version/v2.0.webp',
    summary: 'A fresh start focused on showing the work.',
    items: [
      ['visual', 'New gallery layout and welcome screen'],
      ['new', 'Lumie, the forest companion'],
      ['upgrade', 'Many new videos, designs and mockups']
    ]
  },
  {
    version: '1.4', title: 'Posts and mockups', date: 'Jul – Sep 2026', image: 'version/v1.4.webp',
    summary: 'The hub starts sharing posts.',
    items: [
      ['new', 'Post feed and art gallery'],
      ['new', 'A little pet on screen'],
      ['upgrade', 'Smarter assistant']
    ]
  },
  {
    version: '1.3', title: 'The Hub', date: 'May – Jun 2026', image: 'version/v1.3.webp',
    summary: 'A full redesign with one place for everything.',
    items: [
      ['visual', 'New look with a top menu and system map'],
      ['new', 'Links to more projects']
    ]
  },
  {
    version: '1.2', title: 'In motion', date: 'Apr 2026', image: 'version/v1.2.webp',
    summary: 'Video comes to the page.',
    items: [
      ['visual', 'Video background and motion previews'],
      ['upgrade', 'Better on phones, with new contact links']
    ]
  },
  {
    version: '1.1', title: 'Ask me', date: 'Mar 2026', image: 'version/v1.1.webp',
    summary: 'An assistant joins the portfolio.',
    items: [
      ['new', 'AI assistant button'],
      ['visual', 'Cleaner project list']
    ]
  },
  {
    version: '1.0', title: 'First page', date: 'Jan 2026', image: 'version/v1.0.webp',
    summary: 'Where it all started.',
    items: [
      ['new', 'A simple hub for projects and experiments']
    ]
  }
];
