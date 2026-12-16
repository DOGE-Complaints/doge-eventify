import _ from 'lodash';

function nthMatch(source, pattern, n) {
  if (n < 0) {
    throw new Error('n must be > 0');
  }

  let match;
  let index;
  let cursor = 0;
  let sourceCopy = source;

  for (let i = 0; i <= n; i += 1) {
    match = pattern.exec(sourceCopy);
    if (!match) {
      return cursor;
    }

    index = match.index;
    cursor += index;

    // move the cursor forward so we don't repeat the initial match
    cursor += 1;
    sourceCopy = sourceCopy.substr(index + 1);
  }

  // move the cursor back to reflect the start of the match
  match.index = cursor - 1;
  return match;
}

export function getPhoneTruncateLength(phone, nonZeroDigitsCount = 3) {
  if (!_.isString(phone)) return 0;

  let returnValue = 0;
  const match = nthMatch(phone, /[1-9]/, nonZeroDigitsCount);

  if (_.isArray(match)) {
    returnValue = _.get(match, 'index', 0);
  } else if (_.isNumber(match)) {
    returnValue = match;
  }

  return _.clamp(returnValue, 1, _.size(phone) - 1);
}

export function truncate(phone) {
  if (!_.isString(phone)) return phone;

  return phone.slice(0, getPhoneTruncateLength(phone));
}
