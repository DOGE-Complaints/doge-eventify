import _ from 'lodash';

const getAlphabet = _.memoize(() => {
  const uriSafeStr = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ';
  /* "*" - is identifier for compact key  */
  return uriSafeStr.split('').map(c => `${c}*`);
});

export default originalDict => {
  const alphabet = getAlphabet();
  const dict = _.take(originalDict, alphabet.length);
  const encMap = _.zipObject(dict, alphabet);
  const decMap = _.invert(encMap);

  const encodeString = value => _.get(encMap, value, value);
  const decodeString = value => _.get(decMap, value, value);

  const encodeArray = _.partialRight(_.map, encodeString);
  const decodeArray = _.partialRight(_.map, decodeString);

  const encodeObjectKeys = obj => _.mapKeys(obj, (v, k) => encodeString(k));
  const decodeObjectKeys = obj => _.mapKeys(obj, (v, k) => decodeString(k));

  const encodeObjectValues = obj =>
    _.mapValues(obj, val => {
      if (_.isString(val)) return encodeString(val);
      if (_.isArray(val)) return encodeArray(val);

      return val;
    });
  const decodeObjectValues = obj =>
    _.mapValues(obj, val => {
      if (_.isString(val)) return decodeString(val);
      if (_.isArray(val)) return decodeArray(val);

      return val;
    });

  const encodeObject = _.flow(encodeObjectKeys, encodeObjectValues);
  const decodeObject = _.flow(decodeObjectKeys, decodeObjectValues);

  return {
    encodeString,
    decodeString,
    encodeArray,
    decodeArray,
    encodeObjectKeys,
    decodeObjectKeys,
    encodeObjectValues,
    decodeObjectValues,
    encodeObject,
    decodeObject,
  };
};
