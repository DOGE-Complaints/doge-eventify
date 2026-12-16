/**
 * MobileFilterSection
 */

import React from 'react';
import PropTypes from 'prop-types';
import { FormattedMessage } from 'react-intl';
import cx from 'classnames';
import _ from 'lodash';

import Translate from 'containers/Translate';
import { messageShape } from 'core/evt-prop-types';
import '../styles.scss';

const propTypes = {
  children: PropTypes.node.isRequired,

  title: PropTypes.object,
  titleMsg: messageShape,
  withBorder: PropTypes.bool,
};

const defaultProps = {
  title: null,
  titleMsg: null,
  withBorder: false,
};

function MobileFilterSection({ children, title, titleMsg, withBorder }) {
  const styleName = cx('section', {
    'section--with-border': withBorder,
  });
  const showTitle = _.isObject(titleMsg) || _.isObject(title);

  return (
    <div styleName={styleName}>
      {showTitle && (
        <div styleName="section__title">
          {_.isNil(title) ? (
            <FormattedMessage {...titleMsg} />
          ) : (
            <Translate value={title} />
          )}
        </div>
      )}

      {children}
    </div>
  );
}

MobileFilterSection.propTypes = propTypes;
MobileFilterSection.defaultProps = defaultProps;

export default MobileFilterSection;
