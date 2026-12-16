/**
 * WizardNav
 */

import React from 'react';
import PropTypes from 'prop-types';
import _ from 'lodash';

import { wizardShape } from './contextTypes';
import './styles.scss';

const propTypes = {
  children: PropTypes.oneOfType([PropTypes.node, PropTypes.func]),
};

const defaultProps = {
  children: null,
};

const contextTypes = {
  wizard: wizardShape.isRequired,
};

function WizardNav({ children }, { wizard }) {
  return _.isFunction(children)
    ? children({ wizard })
    : React.cloneElement(React.Children.only(children), { wizard });
}

WizardNav.propTypes = propTypes;
WizardNav.defaultProps = defaultProps;
WizardNav.contextTypes = contextTypes;

export default WizardNav;
