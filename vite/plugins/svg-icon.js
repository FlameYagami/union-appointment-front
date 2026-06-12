import path from 'path';

import { createSvgIconsPlugin } from 'vite-plugin-svg-icons';

import { getRootDir } from '#scripts/utils/pathHelpers.js';

export default function createSvgIcon(isBuild) {
  return createSvgIconsPlugin({
    iconDirs: [path.resolve(getRootDir(), 'src/assets/icons/svg')],
    symbolId: 'icon-[dir]-[name]',
    svgoOptions: isBuild
  });
}
