import { createSelector } from 'reselect';
import { connect } from 'react-redux';
import _ from 'lodash';

import { selectResponsiveDomain } from './selectors';

const makePropsSelector = makeProps =>
  createSelector(selectResponsiveDomain, responsive => {
    return makeProps({
      ...responsive,
      isPhone: responsive.phone,
      isMobile: responsive.mobile,
      isTablet: responsive.tablet,
      isDesktop: responsive.desktop,
    });
  });

export default function withViewport(
  { createProps = ['isPhone', 'isMobile', 'isTablet', 'isDesktop'] } = {},
) {
  if (!_.isFunction(createProps) && !_.isArray(createProps)) {
    throw new Error(
      `withViewport createProps param must be a func or array of strings, got: ${
        createProps
      }`,
    );
  }

  const makeProps = _.isFunction(createProps)
    ? createProps
    : responsive => ({
        viewport: _.pick(responsive, createProps),
      });

  const viewportSelector = makePropsSelector(makeProps);
  const mapStateToProps = state => viewportSelector(state);

  return connect(mapStateToProps);
}
