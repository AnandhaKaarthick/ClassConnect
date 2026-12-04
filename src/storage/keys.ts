export const STORAGE_KEYS = {
  users: 'cc:users',
  session: 'cc:session',
  seeded: 'cc:seeded',
  demoDataSeeded: 'cc:demo_data_v3',
  theme: 'cc:theme',
  subjects: (userId: string) => `cc:subjects:${userId}`,
  assignments: (userId: string) => `cc:assignments:${userId}`,
} as const;
