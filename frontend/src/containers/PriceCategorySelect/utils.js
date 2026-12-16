import _ from 'lodash';

export const ageNormalize = value => value.replace(/[^0-9.,]/g, '');
export const parseSelectValue = (value = '') => `${value}`.split(',');
export const formatSelectValue = (value = []) =>
  _.isArray(value) ? value.join(',') : '';
