
// This file is retired as database persistence is removed.
export const db = {
  getCurrentUser: () => ({ id: 'default', name: 'User', email: 'user@example.com' }),
  saveDataset: async () => {},
  getDatasets: async () => []
};
