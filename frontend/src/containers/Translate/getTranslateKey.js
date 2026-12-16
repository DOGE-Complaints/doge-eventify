import _ from 'lodash';

export default (value, languages) => {
  const valueLanguages = Object.keys(value);
  const matchedLanguages = _.intersection(languages, valueLanguages);
  return matchedLanguages.length ? matchedLanguages[0] : valueLanguages[0];
};
