if (process.env.NODE_ENV === 'production') {
  require('es6-promise/auto');
  // ES2015+ features
  require('babel-polyfill');
  // Picture polyfill
  require('picturefill/dist/picturefill.min');
  // requestIdleCallback
  require('ric/src/ric-polyfill');
}

// ES6 Proxy polyfill
require('proxy-polyfill/proxy.min');
// Object-fit polyfill
require('object-fit-images/dist/ofi.min');
// Element.closest polyfill
require('element-closest');
