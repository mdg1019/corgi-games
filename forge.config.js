import path from 'node:path'

export default {
  packagerConfig: {
    icon: path.resolve('assets/corgi'),
    executableName: 'corgi-games',
  },
  makers: [
    {
      name: '@electron-forge/maker-squirrel',
      config: {
        name: 'corgi_games',
        iconUrl: path.resolve('assets/corgi.ico'),
        setupIcon: path.resolve('assets/corgi.ico'),
      },
    },
    {
      name: '@electron-forge/maker-deb',
      config: {
        options: {
          icon: path.resolve('assets/corgi.png'),
        },
      },
    },
  ],
}
