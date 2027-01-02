export const platforms = [
  { id: 'mac', name: 'macOS' },
  { id: 'win', name: 'Windows' },
  { id: 'linux', name: 'Linux' },
  { id: 'ios', name: 'iOS' },
  { id: 'android', name: 'Android' },
] as const;
export type Platform = typeof platforms[number]['id'];

export const packages = {
  mac: {
    name: 'macOS', chip: 'Apple Silicon + Intel', format: 'DMG', bytes: 59783749,
    file: 'Vaelik-0.5.0-beta.1-macos.dmg',
    digest: 'fd8341931918618cd46946e493e2ac2aea57302d39ec07ebdc6528e00088b13e',
  },
  win: {
    name: 'Windows', chip: 'x64', format: 'ZIP', bytes: 26675105,
    file: 'Vaelik-0.5.0-beta.1-windows-x64.zip',
    digest: 'c4464b5350fbe16ad8a0ff9b7245aeafaa19d6c8c9b7116b9079597775b30052',
  },
  linux: {
    name: 'Linux', chip: 'x86_64', format: 'TAR.GZ', bytes: 25521341,
    file: 'Vaelik-0.5.0-beta.1-linux-x86_64.tar.gz',
    digest: 'd7ba5c34fb73c51970f4584654f0bad73d1619b8fad7609f60701c4d6c987483',
  },
  arm: {
    name: 'Linux', chip: 'ARM64', format: 'TAR.GZ', bytes: 24125613,
    file: 'Vaelik-0.5.0-beta.1-linux-aarch64.tar.gz',
    digest: 'acf21d1276b7d1d60071ce62a533e60cb162f5f61351e3041305d9e74e9220d7',
  },
} as const;
