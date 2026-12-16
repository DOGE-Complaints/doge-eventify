const _ = require('lodash');

/**
 * For minimize cookie size store json as string like "key1#value1|key2#value2",
 * where "#" is divider for key-value,
 * and "|" is divider for items (key-value pairs).
 *
 * Boolean values optimization: replace false to "-" and true to "+"
 */
const keyValueDivider = '#';
const itemsDivider = '|';

const formatItemValue = val =>
  _.toString(val)
    .replace('false', '-')
    .replace('true', '+');

const parseItemValue = (input = '') => {
  // Trim value
  const val = _.trim(input);

  // Return empty string
  if (_.isEmpty(val)) return '';

  // Try parse as number
  const asNumber = _.toNumber(val);
  if (!_.isNaN(asNumber)) return asNumber;

  // Parse as boolean
  switch (val) {
    case '+': {
      return true;
    }
    case '-': {
      return false;
    }
    default: {
      return val;
    }
  }
};

const formatKeyValue = (key, val) =>
  `${key}${keyValueDivider}${formatItemValue(val)}`;

module.exports = {
  format: input => {
    if (!_.isObject(input)) {
      console.error(
        `Session jsonItemCfg.format argument must be of type object, got: ${
          input
        }`,
      );

      return '';
    }

    return _.reduce(
      input,
      (acc, val, key) => [...acc, formatKeyValue(key, val)],
      '',
    ).join(itemsDivider);
  },
  parse: input => {
    if (_.isEmpty(input)) {
      return {};
    }

    return _.reduce(
      input.split(itemsDivider),
      (acc, item) => {
        const [key, val] = item.split(keyValueDivider);

        if (_.isEmpty(key)) return acc;

        return {
          ...acc,
          [key]: parseItemValue(val),
        };
      },
      {},
    );
  },
};
