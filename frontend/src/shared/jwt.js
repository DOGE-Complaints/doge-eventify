const jwtDecode = require('jwt-decode');
const has = require('lodash/has');
const runtimeErrors = require('../core/runtime-errors/index');

const { JsonWebTokenError, TokenExpiredError } = runtimeErrors;

const getTokenExpirationDate = token => {
  let decoded;

  try {
    decoded = jwtDecode(token);
  } catch (e) {
    return null;
  }

  if (!has(decoded, 'exp')) {
    return null;
  }

  const date = new Date(0); // The 0 here is the key, which sets the date to the epoch
  date.setUTCSeconds(decoded.exp);

  return date;
};

const isTokenExpired = token => {
  const date = getTokenExpirationDate(token);

  if (date === null) {
    return false;
  }

  // Token expired?
  return !(date.valueOf() > new Date().valueOf());
};

const verify = token => {
  if (!token) {
    throw new JsonWebTokenError('JWT token must be provided');
  }

  if (typeof token !== 'string') {
    throw new JsonWebTokenError('JWT token must be a string');
  }

  const parts = token.split('.');
  if (parts.length !== 3) {
    throw new JsonWebTokenError('JWT token malformed');
  }

  if (isTokenExpired(token)) {
    throw new TokenExpiredError(
      'JWT token expired',
      getTokenExpirationDate(token),
    );
  }
};

const isTokenInvalid = token => {
  try {
    verify(token);
    return false;
  } catch (e) {
    return true;
  }
};

module.exports = {
  getTokenExpirationDate,
  isTokenExpired,
  isTokenInvalid,
  verify,
};
