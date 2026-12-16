import React from 'react';
import PropTypes from 'prop-types';

import EvtConfig from 'core/evt-config';
import Link from 'containers/Link';
import getEventUrl from 'shared/getEventUrl';

import propTypes, { defaultProps } from '../propTypes';
import './styles.scss';

function Container({
  instance,
  className,
  style,
  withoutLink,
  children,
  openInNewTab,
  isEmbedded,
}) {
  let Element = 'div';
  const elementProps = {};

  if (!withoutLink) {
    const instanceUrl = `${EvtConfig.stage.origin}${getEventUrl(instance)}`;
    const url = isEmbedded ? `${instanceUrl}?isEmbedded=1` : instanceUrl;

    if (openInNewTab) {
      Element = 'a';
      elementProps.href = url;
      elementProps.target = '_blank';
    } else {
      Element = Link;
      elementProps.to = url;
    }
  }

  return (
    <Element
      {...elementProps}
      styleName="container"
      className={className}
      style={style}
    >
      {children}
    </Element>
  );
}

Container.propTypes = {
  ...propTypes,

  children: PropTypes.node.isRequired,
};

Container.defaultProps = defaultProps;

export default Container;
