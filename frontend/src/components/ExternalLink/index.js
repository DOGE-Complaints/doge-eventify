/**
 * ExternalLink
 */

import PropTypes from 'prop-types';

import React from 'react';
import Linkifier from 'react-linkifier';

import './styles.scss';

const propTypes = {
  url: PropTypes.string.isRequired,
  title: PropTypes.string,
  className: PropTypes.string,
};

const defaultProps = {
  title: '',
  className: '',
};

function ExternalLink({ url, title, className }) {
  return (
    <Linkifier
      target="_blank"
      title={title}
      styleName="link"
      className={className}
    >
      {url}
    </Linkifier>
  );
}

ExternalLink.propTypes = propTypes;
ExternalLink.defaultProps = defaultProps;

export default ExternalLink;
