// Placeholder content. Swap the lorem ipsum for the real thing.

export interface Link {
  label: string;
  href: string;
}

export interface Project {
  name: string;
  stack: string;
  year: string;
  blurb: string;
  links: Link[];
}

export const SSH_COMMAND = 'ssh selimhan.dev';

export const PROJECTS: Project[] = [
  {
    name: 'lorem ipsum',
    stack: 'lorem · ipsum',
    year: '2026',
    blurb:
      'Lorem ipsum dolor sit amet, consectetur adipiscing elit. Integer posuere erat a ante venenatis dapibus.',
    links: [
      { label: 'code', href: '#' },
      { label: 'demo', href: '#' },
    ],
  },
  {
    name: 'dolor sit',
    stack: 'dolor',
    year: '2026',
    blurb:
      'Sed posuere consectetur est at lobortis. Cras mattis consectetur purus sit amet fermentum.',
    links: [{ label: 'code', href: '#' }],
  },
  {
    name: 'amet consectetur',
    stack: 'sit · amet',
    year: '2025',
    blurb:
      'Maecenas faucibus mollis interdum. Vestibulum id ligula porta felis euismod semper. Nulla vitae elit libero.',
    links: [{ label: 'writeup', href: '#' }],
  },
  {
    name: 'adipiscing elit',
    stack: 'consectetur',
    year: '2026',
    blurb: 'Aenean lacinia bibendum nulla sed consectetur. Donec ullamcorper nulla.',
    links: [{ label: 'code', href: '#' }],
  },
];

export const ABOUT: string[] = [
  'Lorem ipsum dolor sit amet, consectetur adipiscing elit. Curabitur blandit tempus porttitor. Donec id elit non mi porta gravida at eget metus.',
  'Vivamus sagittis lacus vel augue laoreet rutrum faucibus dolor auctor. Etiam porta sem malesuada magna mollis euismod. Cum sociis natoque penatibus et magnis dis parturient montes.',
  'Fusce dapibus, tellus ac cursus commodo, tortor mauris condimentum nibh, ut fermentum massa justo sit amet risus.',
];

export const CONTACT: Link[] = [
  { label: 'email', href: 'mailto:hello@example.com' },
  { label: 'github', href: 'https://github.com/' },
  { label: 'cv (pdf)', href: '#' },
];
