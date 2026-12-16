const cookie = require('js-cookie');

const getBuildTargetDomain = () => {
  const target = process.env.STAGE || 'prod';

  // Revival: host-only cookies when running on a custom origin
  if (process.env.SITE_ORIGIN) {
    return '';
  }

  if (process.env.NODE_ENV !== 'production') {
    return '';
  } else if (target === 'prod') {
    return 'evt.life';
  } else if (target === 'uat') {
    return 'uat.eventifyapp.com';
  } else if (target === 'dev') {
    return 'dev.eventifyapp.com';
  } else {
    return '';
  }
};

const setCookie = (key, value) => {
  const domain = getBuildTargetDomain();
  if (process.browser) {
    cookie.set(key, value, {
      expires: 30,
      domain: domain.length ? domain : undefined,
    });
  }
};

const removeCookie = key => {
  const domain = getBuildTargetDomain();
  if (process.browser) {
    cookie.remove(key, {
      expires: 30,
      domain: domain.length ? domain : undefined,
    });
  }
};

const getCookieFromBrowser = key => {
  return cookie.get(key);
};

const getCookieFromServer = (key, req) => {
  if (!req.headers.cookie) {
    return undefined;
  }
  const rawCookie = req.headers.cookie
    .split(';')
    .find(c => c.trim().startsWith(`${key}=`));
  if (!rawCookie) {
    return undefined;
  }
  return rawCookie.split('=')[1];
};

const getCookie = (key, req) => {
  return process.browser
    ? getCookieFromBrowser(key)
    : getCookieFromServer(key, req);
};

module.exports = {
  setCookie,
  getCookie,
  removeCookie,
};
