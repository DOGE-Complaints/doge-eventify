import axios from 'axios';
import _ from 'lodash';

import EvtConfig from 'core/evt-config';

import { selectboxValues } from './constants';

const loadSelectboxOptions = (value, name, token, organiserIds) => {
  const buildSearchString = str =>
    _.toString(str).replace(/(\(|\)|:|\||,)/g, s => `\\${s}`);

  const filter =
    name === 'organiser' ? null : `organiserId:in:${organiserIds.join(' ')}`;
  const selectboxValue = _.get(selectboxValues, name);
  const endpoint = _.get(selectboxValue, 'endpoint');
  const params = { search: buildSearchString(value), filter };

  return axios
    .get(`${EvtConfig.stage.apiRootUrl}/${endpoint}`, {
      headers: {
        'Content-Type': 'application/json',
        Authorization: token,
      },
      params,
    })
    .then(resp => resp.data);
};

export { loadSelectboxOptions };
