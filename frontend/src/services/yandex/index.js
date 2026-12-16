import axios from 'axios';
import _get from 'lodash/get';

import EvtConfig from 'core/evt-config';

/**
 * Detect language
 */
const detectUrl = 'https://translate.yandex.net/api/v1.5/tr.json/detect';
const makedetectReqOpts = text => ({
  headers: {
    'Content-Type': 'application/x-www-form-urlencoded',
  },
  params: {
    text,
    key: EvtConfig.yandex.apiKey,
  },
});

export const detectLang = text =>
  axios
    .get(detectUrl, makedetectReqOpts(text))
    .then(({ data, status }) => {
      if (status >= 200 && status < 300) {
        return data.lang || 'en';
      }
      return _get(data, 'message');
    })
    .catch(err => _get(err, 'response.data'));
