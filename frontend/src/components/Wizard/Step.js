/**
 * WizardStep
 */

import React from 'react';
import PropTypes from 'prop-types';
import _ from 'lodash';

import { InternalImplError } from 'core/runtime-errors';
import './styles.scss';

const propTypes = {
  children: PropTypes.node.isRequired,

  name: PropTypes.string,
  names: PropTypes.arrayOf(PropTypes.string),
  className: PropTypes.string,
  style: PropTypes.object,
};

const defaultProps = {
  name: null,
  names: null,
  className: null,
  style: null,
};

function WizardStep({ name, names, children, className, style }) {
  if (!name && !_.isArray(names)) {
    throw new InternalImplError('WizardStep require prop "name" or "names"');
  }

  const dataProps = {
    'data-step': name,
    'data-steps': _.isArray(names) ? names.join(',') : null,
  };
  return (
    <div {...dataProps} className={className} style={style}>
      {children}
    </div>
  );
}

WizardStep.propTypes = propTypes;
WizardStep.defaultProps = defaultProps;

export default WizardStep;
