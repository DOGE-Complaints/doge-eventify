/**
 * WizardSteps
 */

import React from 'react';
import PropTypes from 'prop-types';
import _ from 'lodash';

import contextTypes from './contextTypes';
import './styles.scss';

const propTypes = {
  children: PropTypes.node.isRequired,

  initialStep: PropTypes.string,
  // Defining this prop will make WizardSteps a controlled component.
  step: PropTypes.string,
  className: PropTypes.string,
  style: PropTypes.object,
};

const defaultProps = {
  initialStep: null,
  step: null,
  className: '',
  style: null,
};

const isNotEmptyString = str => _.isString(str) && _.size(str) > 0;

class WizardSteps extends React.Component {
  UNSAFE_componentWillMount() {
    const { initialStep } = this.props;
    const { wizard, wizardInit } = this.context;

    if (wizard && !wizard.steps.length) {
      const steps = React.Children.toArray(this.props.children)
        .filter(child => isNotEmptyString(_.get(child, 'props.name')))
        .map(({ props: { name } }) => ({ name }));

      wizardInit(steps, initialStep);
    }
  }

  render() {
    const { pending, renderPending, step } = this.context.wizard;
    const currentStep = this.props.step || _.get(step, 'name', null);
    let children = null;

    if (pending) {
      children = renderPending();
    } else if (currentStep) {
      /* eslint-disable react/no-array-index-key */
      children = React.Children.toArray(this.props.children)
        .filter(ch =>
          _.some([
            _.get(ch, 'props.name', null) === currentStep,
            _.includes(_.get(ch, 'props.names'), currentStep),
          ]),
        )
        .map((ch, index) =>
          React.cloneElement(ch, { key: `${ch.props.name}-${index}` }),
        );
      /* eslint-enable react/no-array-index-key */
    }

    return (
      <div className={this.props.className} style={this.props.style}>
        {children}
      </div>
    );
  }
}

WizardSteps.propTypes = propTypes;
WizardSteps.defaultProps = defaultProps;
WizardSteps.contextTypes = contextTypes;

export default WizardSteps;
