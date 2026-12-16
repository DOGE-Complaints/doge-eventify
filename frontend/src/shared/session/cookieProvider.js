const { setCookie, getCookie, removeCookie } = require('../cookie');

module.exports = {
  set: setCookie,
  get: getCookie,
  remove: removeCookie,
};
