const _ = require('lodash');
const axios = require('axios');
const LRU = require('lru-cache');

const jwt = require('../src/shared/jwt');

// Utils
const execOrIdentity = p => (_.isFunction(p) ? p() : p);
const anyPass = _.partialRight(_.some, execOrIdentity);

module.exports = (opts = {}) => {
  const options = Object.assign({}, opts, {
    cache: {
      max: 500,
      maxAge:
        process.env.NODE_ENV === 'development' ? 1000 * 60 * 5 : 1000 * 60,
    },
  });

  // Api client setup
  const client = axios.create({
    baseURL: process.env.API_URL || 'https://dev.eventifyapp.com/api',
    timeout: 3 * 1000,
    responseType: 'json',
  });

  const fetchUser = token => {
    return client.get('/users/me?with=roles', {
      headers: {
        authorization: token,
      },
    });
  };

  let cache = LRU(options.cache);

  return (req, res, next) => {
    const { originalUrl } = req;
    const token = _.get(req, 'session.token');

    /**
     * Lazy check predicates and next immediately if any:
     * - user already in req
     * - is req for static files
     * - token invalid
     */
    const nextImmediately = anyPass([
      req.user,
      req.method !== 'GET',
      () => originalUrl.indexOf('/_next/') >= 0,
      () => originalUrl.indexOf('/static/') >= 0,
      () => jwt.isTokenInvalid(token),
    ]);

    if (nextImmediately) {
      return next();
    }

    const setUser = user => (req.user = user);
    const setUserAndCache = user => {
      setUser(user);
      cache.set(token, user);
    };

    if (cache.has(token)) {
      setUser(cache.get(token));
      return next();
    }

    fetchUser(token)
      .then(({ status, data }) => {
        if (status >= 200 && status < 300) {
          setUserAndCache(data);
        }
        next();
      })
      .catch((err) => {
        next();
      });
  };
};
