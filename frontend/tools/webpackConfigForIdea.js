const path = require('path');

module.exports = {
  resolve: {
    modules: [
      path.resolve(__dirname, '../src'),
      'node_modules',
    ],
    alias: {
      shared: path.resolve(__dirname, '../src/shared'),
      styles: path.resolve(__dirname, '../src/styles'),
    },
    extensions: ['.js', '.json', '.scss'],
  }
};
