/**
 * Breadcrumbs
 */

import PropTypes from 'prop-types';
import React from 'react';
import { FormattedMessage } from 'react-intl';
import shortId from 'shortid';
import cx from 'classnames';
import _ from 'lodash';

import Icon from 'components/Icon';
import Link from 'containers/Link';
import './styles.scss';

function Breadcrumbs({ crumbs }) {
  return (
    <div styleName="container">
      {crumbs.map((crumb, index) => {
        const isLastItem = index === crumbs.length - 1;
        const linkTextStyleName = cx('link__text', {
          'link__text--disabled': isLastItem,
        });

        return (
          <span key={shortId.generate()} styleName="span-with-arrow">
            <Link to={crumb.link} styleName="link" disabled={isLastItem}>
              <span styleName={linkTextStyleName}>
                {_.isObject(crumb.title) ? (
                  <FormattedMessage {...crumb.title} />
                ) : (
                  crumb.title
                )}
              </span>
            </Link>
            {!isLastItem && (
              <Icon
                name="arrow-right"
                fontSize="16px"
                color="green"
                styleName="arrow"
              />
            )}
          </span>
        );
      })}
    </div>
  );
}

Breadcrumbs.propTypes = {
  crumbs: PropTypes.arrayOf(PropTypes.object),
};
Breadcrumbs.defaultProps = {
  crumbs: [],
};

export default Breadcrumbs;
