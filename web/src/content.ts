// Everything the site says. Edit the words here; the pages pick them up automatically.
// Links set to '#' are placeholders (e.g. the Urban Lab repo until it's published).

export interface Link {
  label: string;
  href: string;
}

/** A picture on a project page. Files live in public/projects/<slug>/. */
export interface Figure {
  src: string;
  alt: string;
  caption: string;
  width: number;
  height: number;
}

/** A project with its own page (/projects/<slug>): what it is, what I did, links. */
export interface FeaturedProject {
  /** URL part: /projects/<slug>. */
  slug: string;
  name: string;
  /** The 3D word on its page (always shown lowercase), if the name is too long to spin nicely. */
  word?: string;
  /** One line for the projects list. */
  oneLiner: string;
  /** Where/with whom, e.g. "TU Delft × AWS, team of 6". */
  context: string;
  years: string;
  stack: string[];
  /** Shown before the stack on the project page. Default: "Built with". */
  stackLabel?: string;
  summary: string;
  points: string[];
  /** How it ended, e.g. a grade or a result. Optional. */
  outcome?: string;
  /** The first one sits under the summary, the rest under "What I did". */
  images?: Figure[];
  links: Link[];
}

/** A one-liner in the "smaller things" list. */
export interface SmallProject {
  name: string;
  years: string;
  stack: string[];
  line: string;
  link?: Link;
}

export interface TimelineEntry {
  role: string;
  place: string;
  placeLink?: string;
  years: string;
  line: string;
}

/**
 * Who the site is about, for page titles, search engines and link previews. `nameAscii` is the
 * spelling without the Turkish dotless ı, so searches typed either way find the site.
 */
export const SITE = {
  name: 'Selimhan Fırat',
  nameAscii: 'Selimhan Firat',
  givenName: 'Selimhan',
  familyName: 'Fırat',
  url: 'https://selimhan.dev',
  // For search engines' structured data (who, where, what), never shown on the page as such.
  jobTitle: 'Software developer (working student)',
  employer: { name: 'Ampelmann', url: 'https://www.ampelmann.nl' },
  university: {
    name: 'TU Delft',
    alternateName: 'Delft University of Technology',
    url: 'https://www.tudelft.nl',
  },
  /** The home page's description in search results and link previews (aim for under ~160 characters). */
  description:
    'Selimhan Fırat: computer science student at TU Delft and part-time R&D developer at Ampelmann. Distributed systems, 3D web apps, simulation and reinforcement learning.',
};

/** Search-result descriptions for the other pages. Project pages use their one-liner. */
export const PAGE_DESCRIPTIONS = {
  projects:
    'Projects by Selimhan Fırat: BuddyNet, Rotterdam Urban Lab, Ampelmann, a homelab, and smaller experiments.',
  about:
    'Selimhan Fırat is a computer science student at TU Delft, with a minor in spatial computing, and a part-time R&D developer at Ampelmann.',
  contact: 'How to reach Selimhan Fırat: email, GitHub and LinkedIn.',
};

/** Two short lines under the name in the menu. */
export const TAGLINE = ['CS student, TU Delft', 'Developer, Ampelmann'];

export const SSH_COMMAND = 'ssh selimhan.dev';

export const FEATURED: FeaturedProject[] = [
  {
    slug: 'buddynet',
    name: 'BuddyNet',
    oneLiner: 'Distributed CSV processing on idle machines. Our own idea, built with AWS.',
    context: 'TU Delft × AWS, team of 6',
    years: '2026',
    stack: ['Java', 'Go', 'Spring Boot', 'Docker'],
    summary:
      'Turns idle machines on a local network into a cluster for crunching large CSV datasets. Our own idea; we defended the design to AWS senior architects and to our professors.',
    points: [
      'Built the Go terminal installer that sets up and manages the registry on Linux, macOS and Windows.',
      'Worked on node discovery (the registry) and node-to-node communication.',
      'Pipelined remote chunk downloads with execution, so workers stop sitting idle.',
      'Built the benchmarking that measures distributed queries against single-machine DuckDB.',
      'Set up containerisation and CI/CD.',
    ],
    outcome: 'Passed the course with a 7.5/10.',
    images: [
      {
        src: '/projects/buddynet/cluster-view.webp',
        alt: 'The BuddyNet tray app showing five machines connected in a cluster view while a CSV job runs, with a progress bar at the bottom.',
        caption:
          'The tray app splitting a CSV job across five machines on a local network (example data).',
        width: 1600,
        height: 1289,
      },
      {
        src: '/projects/buddynet/installer.webp',
        alt: 'A terminal screen of the Go installer: registry state, a table of four connected nodes, and a menu of actions.',
        caption:
          'The Go terminal installer I built, managing the registry container and listing the nodes that have joined (example data).',
        width: 1200,
        height: 1003,
      },
      {
        src: '/projects/buddynet/job-builder.webp',
        alt: 'The job builder in the tray app: a selected CSV file with its columns, three pipeline steps, and a dispatch button.',
        caption:
          'Building a query: pick a CSV, stack filter, select and aggregate steps, then send it to the cluster.',
        width: 1600,
        height: 1067,
      },
    ],
    links: [{ label: 'Source on GitHub', href: 'https://github.com/buddynet-dev/buddynet' }],
  },
  {
    slug: 'urban-lab',
    name: 'Rotterdam Urban Lab',
    word: 'urban lab',
    oneLiner:
      '3D app comparing two housing designs on wind, traffic and weather, plus an RL agent that plans the site.',
    context: 'TU Delft Geo-Computation Studio, group project',
    years: '2026',
    stack: ['Python', 'XGBoost', 'PyTorch', 'Stable-Baselines3', 'OpenFOAM', 'CesiumJS'],
    summary:
      'An interactive 3D web app that compares two housing designs for a site in Rotterdam on wind, noise, traffic and land use.',
    points: [
      'Weather forecast on live KNMI data: XGBoost with about 59 % lower error than persistence for temperature 6 hours ahead, and 90 % intervals that hold 89–93 % of the time.',
      'Pedestrian wind comfort simulated with OpenFOAM CFD (2.5 M cells) and checked against the Dutch NEN 8100 standard.',
      'Car traffic generated by each design, on the OpenStreetMap road network.',
      'Reinforcement learning site planner: a Gymnasium environment that assigns land use to the site’s 193 cells one at a time, with a reward built from the project’s urban indicators and the hard constraints as action masks (MaskablePPO, 500k steps, 3 seeds × 3 weightings).',
      'The planner’s best of 50 sampled layouts scores 0.993 and 0.997 against greedy search’s 0.987 and 1.000 on two weightings, and 0.956 vs 0.982 on the third. Random layouts score around −23.',
      'Audited the analyses after grading and rebuilt the ones that were wrong. The course model’s “Q-learning” turned out to be a lookup table of observed frequencies, which is why I replaced it with the planner above.',
    ],
    images: [
      {
        src: '/projects/urban-lab/app-3d.jpg',
        alt: 'The web app in its 3D view: a red high-rise next to a park on the site, with scores and building statistics in a side panel.',
        caption:
          'The app comparing the designs. Here, Tower in the Park: one 145 m tower with a park around it, 493 homes.',
        width: 1600,
        height: 757,
      },
      {
        src: '/projects/urban-lab/wind-comfort.jpg',
        alt: 'Three maps of wind comfort classes on the site: the existing situation, the tower design and the courtyard design.',
        caption:
          'Pedestrian wind comfort from the OpenFOAM runs. The tower leaves 1 % of the plot good for sitting and makes a 396 m² dangerous zone; courtyard blocks raise sitting to 69 %.',
        width: 1600,
        height: 590,
      },
      {
        src: '/projects/urban-lab/rl-planner.jpg',
        alt: 'Training curves of the reinforcement learning planner for three weightings, and the land-use layouts it produced, next to one of the hand-made designs.',
        caption:
          'The RL planner. Top: score during training for three indicator weightings, with greedy search and our two designs as reference lines. Bottom: the layouts it produces, and one hand-made design.',
        width: 1540,
        height: 745,
      },
      {
        src: '/projects/urban-lab/forecast-error.jpg',
        alt: 'Bar chart of forecast error for persistence, ridge regression and XGBoost at 1, 6 and 24 hours ahead, for wind speed and temperature.',
        caption:
          'Forecast error on almost two years of held-out KNMI data (Rotterdam, station 344). XGBoost beats a no-change forecast at every horizon.',
        width: 1596,
        height: 691,
      },
    ],
    links: [
      { label: 'Source', href: '#' },
      { label: 'Live demo', href: '#' },
    ],
  },
  {
    slug: 'ampelmann',
    name: 'Ampelmann',
    oneLiner: 'Software for offshore engineering calculations, built with R&D engineers.',
    context: 'R&D, working student (part-time)',
    years: 'May 2026 – now',
    stack: ['Python', 'Azure', 'CI/CD'],
    stackLabel: 'Mostly built with',
    summary:
      'Software around offshore engineering calculations, built with R&D engineers who are not developers. Most of the job is turning unclear requirements into code they can trust.',
    points: [
      'Python pipelines for offshore workability calculations.',
      'An internal GUI for calculating load cases.',
      'Found and fixed calculation errors, then set up CI pipelines that verify the calculations so they cannot come back.',
      'Now building an API layer on Azure (Container Apps Jobs, Queues) that exposes engineering tools to a client-facing system.',
    ],
    links: [{ label: 'ampelmann.nl', href: 'https://www.ampelmann.nl' }],
  },
  {
    slug: 'homelab',
    name: 'Homelab',
    oneLiner: 'An old laptop that now runs my media, network, smart home and CI.',
    context: 'An old laptop that grew',
    years: '2025 – now',
    stack: ['Linux', 'Docker', 'Tailscale', 'Cloudflare'],
    summary:
      'Started as a Minecraft server for friends. It is where my networks course finally clicked, and where I learned what keeping something running actually takes.',
    points: [
      'Docker services: Jellyfin and Seerr, Pi-hole for the whole network, a ROM library for emulation.',
      'Home Assistant with Zigbee: temperature-driven automations and an electricity-usage dashboard.',
      'Public services through Cloudflare Tunnels with no open inbound ports; everything else over Tailscale, which also serves as an exit node.',
      "Hosted BuddyNet's CI runners and install scripts, and the Soffra backend.",
      'A remote development setup over SSH for working with coding agents from anywhere.',
    ],
    links: [],
  },
];

export const SMALL: SmallProject[] = [
  {
    name: 'Procedural building',
    years: '2026',
    stack: ['Houdini', 'Python'],
    line: 'Group project: a Houdini model that fills a real Rotterdam site with 3 m voxels, then carves away whatever takes too much sun from the neighbours. Change an input and the whole building regenerates. In progress.',
  },
  {
    name: 'Soffra',
    years: '2026',
    stack: ['Java', 'Spring Boot', 'PostgreSQL'],
    line: 'Backend for a food-sharing app, with a friend: JWT auth with refresh tokens, CI with integration tests, self-hosted.',
  },
  {
    name: '2048 AI',
    years: '2026',
    stack: ['Java'],
    line: 'Expectimax player evaluating up to ~7M nodes/s single-threaded, with seeded, checkpointed experiments.',
    link: { label: '2048 AI', href: 'https://github.com/selimhanfirat/2048-engine' },
  },
  {
    name: 'Swipe similarity',
    years: '2025',
    stack: ['Python', 'NumPy'],
    line: 'MinHash/LSH and non-negative matrix factorisation on a sparse dating-app swipe dataset.',
  },
  {
    name: 'This site',
    years: '2026',
    stack: ['TypeScript', 'three.js', 'GLSL', 'Vite'],
    line: 'No UI framework: TypeScript, three.js and two shader patches. The scene renders into a low-resolution target that the browser upscales without smoothing; a vertex shader snaps every vertex to that pixel grid, and a post pass does gamma correction, with optional colour quantisation and 4×4 Bayer dithering. Letters are extruded from font outlines and centred from their bounding boxes; page changes sink and raise them with smoothstep easing, and on narrow screens the lens widens by turning a minimum horizontal field of view into a vertical one.',
  },
];

export const ABOUT: string[] = [
  "I'm Selimhan Fırat, a computer science student at TU Delft with a minor in spatial computing at the architecture faculty.",
  'Next to that I work part-time as a developer in R&D at Ampelmann, on software around offshore engineering calculations. Most people I work with are engineers rather than developers, so a big part of the job is turning unclear requirements into code they can trust, and explaining why it works the way it does.',
  "I like connecting things that don't usually meet: software and engineering, simulations and cities, a laptop in a cupboard and a distributed systems project. When something breaks, I want to know why.",
];

export const TIMELINE: TimelineEntry[] = [
  {
    role: 'Software developer (working student)',
    place: 'Ampelmann',
    placeLink: 'https://www.ampelmann.nl',
    years: 'May 2026 – now',
    line: 'R&D: calculation pipelines, verification CI, Azure backend.',
  },
  {
    role: 'BSc Computer Science and Engineering',
    place: 'TU Delft',
    years: 'Sep 2024 – Jun 2027',
    line: 'Minor in Spatial Computing (geospatial digital twins, GIS, machine learning on spatial data).',
  },
];

export const CONTACT: Link[] = [
  { label: 'contact@selimhan.dev', href: 'mailto:contact@selimhan.dev' },
  { label: 'GitHub', href: 'https://github.com/selimhanfirat' },
  { label: 'LinkedIn', href: 'https://www.linkedin.com/in/selimhanfirat/' },
];
