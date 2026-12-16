import React from 'react';
import PropTypes from 'prop-types';
import _ from 'lodash';

import Icon from 'components/Icon';
import styles from './styles.scss';

function PrevNextButton({ direction, onClick, href }) {
  const icon = direction === 'prev' ? 'angle-left' : 'angle-right';
  const asLink = _.size(href) > 0;
  const Component = asLink ? 'a' : 'button';
  const props = asLink
    ? {
        href,
      }
    : {
        type: 'button',
      };

  return (
    <Component {...props} styleName="arrow" onClick={onClick}>
      <Icon
        source="fa"
        name={icon}
        color="inherit"
        fontSize="20px"
        containerClassName={styles.arrow__icon}
      />
    </Component>
  );
}

PrevNextButton.propTypes = {
  direction: PropTypes.oneOf(['prev', 'next']).isRequired,
  onClick: PropTypes.func.isRequired,

  href: PropTypes.string,
};

PrevNextButton.defaultProps = {
  href: null,
};

export default PrevNextButton;
