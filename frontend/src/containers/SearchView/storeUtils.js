import { createAction } from 'redux-actions';
import _ from 'lodash';

import createReduxDuck from 'utils/reduxUtils';

const prefix = 'SearchView';

export const makeDuck = domain => {
  const name = _.isEmpty(domain) ? prefix : `${prefix}/${domain}`;
  return createReduxDuck(name);
};

const makeActionMetaCreator = instance => () => ({ instance });
export const makeAction = (
  instance,
  type,
  payloadCreator = _.identity,
  metaCreator,
) => {
  if (_.isEmpty(instance) || !_.isString(instance)) {
    throw new TypeError(
      `makeAction "instance" argument expecting a string but got ${instance}`,
    );
  }

  if (_.isEmpty(type) || !_.isString(type)) {
    throw new TypeError(
      `makeAction "type" argument expecting a string but got ${instance}`,
    );
  }

  const baseMetaCreator = makeActionMetaCreator(instance);
  let createMeta;

  if (_.isFunction(metaCreator)) {
    createMeta = (...args) => {
      return _.merge({}, metaCreator(...args), baseMetaCreator());
    };
  } else {
    createMeta = baseMetaCreator;
  }

  return createAction(type, payloadCreator, createMeta);
};
