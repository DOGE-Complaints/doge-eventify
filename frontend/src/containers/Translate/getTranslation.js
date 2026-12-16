import _ from 'lodash';

import getTranslateKey from './getTranslateKey';

export default (value, languages) => {
  const filteredValue = _.omitBy(value, _.isEmpty);
  const lang = getTranslateKey(filteredValue, languages);
  return filteredValue[lang];
};
