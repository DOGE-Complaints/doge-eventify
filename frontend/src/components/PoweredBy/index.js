/**
 * PoweredBy
 */

import PropTypes from 'prop-types';
import React from 'react';
import { FormattedMessage } from 'react-intl';

import { phrases } from 'commonMessages';
import logoSrc from './logo.svg';
import './styles.scss';

function PoweredBy({ link, message }) {
  return (
    <div styleName="container">
      <span styleName="text">
        <FormattedMessage {...phrases.poweredBy} />
      </span>
      <a styleName="link" href={link} target="_blank" rel="noopener noreferrer">
        <img styleName="logo" src={logoSrc} alt="" />
        <span styleName="text">
          <FormattedMessage {...message} />
        </span>
      </a>
    </div>
  );
}

PoweredBy.propTypes = {
  link: PropTypes.string,
  message: PropTypes.object,
};

PoweredBy.defaultProps = {
  link: 'https://solutions.evt.life',
  message: phrases.eventifyCalendar,
};

export default PoweredBy;
