import { compose } from 'recompose';
import _ from 'lodash';

import withStore from './withStore';
import withIntl from './withIntl';
import withDemandRoles from './withDemandRoles';
import withLoadData from './withLoadData';
import withLayout from './withLayout';
import withPageContainer from './PageContainer';

const defaultOptions = {
  layout: true,
  requiredAuth: false,
  roles: null,
  loadData: null,
};

export default (options = defaultOptions) => {
  const { layout, loadData, requiredAuth, roles } = _.merge(
    {},
    defaultOptions,
    options,
  );

  let hocs = [];

  if (layout) {
    hocs.push(withLayout);
  }

  if (requiredAuth || _.isArray(roles)) {
    hocs.push(withDemandRoles({ roles }));
  }

  if (_.isObject(loadData)) {
    hocs.push(withLoadData(loadData));
  }

  return compose(withStore, withIntl, ...hocs, withPageContainer);
};
