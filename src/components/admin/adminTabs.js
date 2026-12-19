export function buildAdminTabGroups(counts) {
  return [
  {
    id: 'operasional',
    label: 'Operasional',
    items: [
      {
        id: 'inbox',
        label: 'Pesan Masuk',
        count: counts.inbox,
        icon: [
          'M22 12h-6l-2 3h-4l-2-3H2',
          'M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z',
        ],
      },
      {
        id: 'logs',
        label: 'Activity Logs',
        count: counts.logs,
        icon: ['M22 12h-4l-3 9L9 3l-3 9H2'],
      },
      {
        id: 'vps',
        label: 'Status VPS',
        count: null,
        icon: [
          'M4 4h16a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z',
          'M4 15h16a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2z',
          'M6 8h.01',
          'M6 19h.01',
        ],
      },
    ],
  },
  {
    id: 'konten',
    label: 'Konten Website',
    items: [
      {
        id: 'profile',
        label: 'Hero & Tentang',
        count: null,
        icon: [
          'M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2',
          'M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8z',
        ],
      },
      {
        id: 'skills',
        label: 'Keahlian',
        count: counts.skills,
        icon: ['M13 2 3 14h9l-1 8 10-12h-9l1-8z'],
      },
      {
        id: 'portfolio',
        label: 'Proyek & Blog',
        count: null,
        icon: ['M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2v11z'],
      },
      {
        id: 'docs',
        label: 'Dokumentasi',
        count: counts.docs,
        icon: [
          'M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z',
          'M14 2v6h6',
          'M16 13H8',
          'M16 17H8',
          'M10 9H8',
        ],
      },
      {
        id: 'media',
        label: 'Media Storage',
        count: counts.media,
        icon: [
          'M5 3h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z',
          'M8.5 10a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3z',
          'M21 15l-5-5L5 21',
        ],
      },
      {
        id: 'settings',
        label: 'Kontak, Menu & Footer',
        count: null,
        icon: [
          'M4 21v-7',
          'M4 10V3',
          'M12 21v-9',
          'M12 8V3',
          'M20 21v-5',
          'M20 12V3',
          'M1 14h6',
          'M9 8h6',
          'M17 16h6',
        ],
      },
    ],
  },
  {
    id: 'komunitas',
    label: 'Komunitas',
    items: [
      {
        id: 'playground',
        label: 'Playground',
        count: counts.playground,
        icon: ['M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z'],
      },
    ],
  },
  {
    id: 'akses',
    label: 'Akses & Keamanan',
    items: [
      {
        id: 'users',
        label: 'Users & Akses',
        count: counts.users,
        icon: [
          'M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2',
          'M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8z',
          'M22 21v-2a4 4 0 0 0-3-3.87',
          'M16 3.13a4 4 0 0 1 0 7.75',
        ],
      },
    ],
  },
];
}
