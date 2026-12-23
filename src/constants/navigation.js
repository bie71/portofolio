import { ARCADE_URL, PLAYGROUND_URL } from '../config/api';

export const NAV_ITEMS = [
  { id: 'hero', label: 'Beranda', href: '#hero' },
  { id: 'about', label: 'Tentang', href: '#about' },
  { id: 'skills', label: 'Keahlian', href: '#skills' },
  { id: 'portfolio', label: 'Proyek', href: '#portfolio' },
  { id: 'blog', label: 'Blog', href: '#blog' },
  {
    id: 'idebox',
    label: 'Idebox',
    children: [
      { id: 'tools', label: 'Tools', to: '/tools' },
      { id: 'news', label: 'News', to: '/news' },
      { id: 'docs', label: 'Docs', to: '/docs' },
      { id: 'playground', label: 'Playground', href: PLAYGROUND_URL },
      { id: 'arcade', label: 'Arcade', href: ARCADE_URL },
    ],
  },
  { id: 'contact', label: 'Kontak', href: '#contact' },
];
