import sprite from 'svg-sprite-loader/runtime/sprite.build';

// require all icons
const iconsFiles = require.context('.', false, /.*\.svg$/);
const iconsCache = {};
iconsFiles.keys().forEach(key => {
  const cacheKey = key.replace('./', '').replace('.svg', '');
  iconsCache[cacheKey] = iconsFiles(key).default;
});

export { iconsCache };

export default () => {
  if (process.env.NODE_ENV !== 'development') {
    return sprite.stringify();
  }

  return '';
};
