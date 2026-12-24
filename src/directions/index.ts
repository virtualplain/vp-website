// Named modes still allow a full-site comparison with the selected combination.
const mode = import.meta.env.MODE;
const preview = mode === 'horizon' || mode === 'workbench' ? mode : undefined;
export const direction = mode === 'original' ? undefined : (preview ?? 'horizon');
export const productDirection = mode === 'original' ? undefined : (preview ?? 'workbench');

export const projects = {
  forgetmenot: {
    name: 'Forgetmenot',
    description: 'Save notes offline and find them again by meaning.',
    command:
      'fmn remember "We chose SQLite so the app can run offline."\nfmn recall "Why did we pick this database?"',
    guides: [
      ['notes/', 'Save and search notes'],
      ['projects/', 'Organise notes by project'],
      ['agents/', 'Connect a coding agent'],
    ],
  },
  pplz: {
    name: 'pplz',
    description: 'Browse files with the arrow keys and learn the matching commands.',
    command: 'pplz list files by size\npplz list folders by name',
    guides: [
      ['menu/', 'Browse with the menu'],
      ['shell/', 'Set up your shell'],
      ['aliases/', 'Create a shortcut'],
    ],
  },
};
