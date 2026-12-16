/**
 * Wizard
 */

import React from 'react';
import PropTypes from 'prop-types';
import { withProps } from 'recompose';
import _ from 'lodash';
import { presets } from 'react-motion';

import Collapse from 'components/Collapse';
import ComponentLoading from 'core/components/ComponentLoading';
import childContextTypes from './contextTypes';
import styles from './styles.scss';

const propTypes = {
  children: PropTypes.node,
  pendingComponent: PropTypes.func,
  className: PropTypes.string,
  style: PropTypes.object,
  onInit: PropTypes.func,
};

const defaultProps = {
  children: null,
  pendingComponent: withProps({ minHeight: 128 })(ComponentLoading),
  className: null,
  style: null,
  onInit: null,
};

const collapseTheme = {
  content: styles['steps-container'],
};

class Wizard extends React.PureComponent {
  constructor(props) {
    super(props);

    this.state = {
      step: {
        name: null,
      },
      pending: false,
    };

    this.steps = [];
  }

  getChildContext() {
    return {
      wizard: {
        step: this.state.step,
        steps: this.steps,
        next: this.next,
        previous: this.previous,
        jumpToStep: this.jumpToStep,
        pending: this.state.pending,
        startPending: this.startPending,
        stopPending: this.stopPending,
        renderPending: this.renderPending,
      },
      wizardInit: this.init,
    };
  }

  init = (steps, initialStep) => {
    const { onInit } = this.props;
    const finalInitialStep = _.isString(initialStep)
      ? _.find(steps, ['name', initialStep])
      : initialStep;
    this.steps = steps;

    this.setState({
      step: finalInitialStep || _.first(steps),
    });

    if (_.isFunction(onInit)) onInit(this.getChildContext());
  };

  jumpToStep = step => {
    this.setState({
      step: _.isString(step) ? _.find(this.steps, ['name', step]) : step,
    });
  };

  next = () => {
    const nextStepIndex = _.findIndex(this.steps, this.state.step) + 1;
    if (_.size(this.steps) > nextStepIndex) {
      this.jumpToStep(this.steps[nextStepIndex]);
    }
  };

  previous = () => {
    const prevStepIndex = _.findIndex(this.steps, this.state.step) - 1;
    if (prevStepIndex >= 0) {
      this.jumpToStep(this.steps[prevStepIndex]);
    }
  };

  startPending = () => {
    this.setState({
      pending: true,
    });
  };

  stopPending = () => {
    this.setState({
      pending: false,
    });
  };

  renderPending = () => {
    const { pendingComponent: Pending } = this.props;

    return <Pending />;
  };

  renderContent() {
    const { className, style } = this.props;

    return (
      <div className={className} style={style}>
        {this.props.children}
      </div>
    );
  }

  render() {
    const isInitialized = !_.isNil(_.get(this.state.step, 'name'));
    const Wrapper = isInitialized ? Collapse : 'div';
    const wrapperProps = isInitialized
      ? {
          springConfig: presets.stiff,
          theme: collapseTheme,
          forceInitialAnimation: false,
          isOpened: true,
        }
      : {};

    return <Wrapper {...wrapperProps}>{this.renderContent()}</Wrapper>;
  }
}

Wizard.propTypes = propTypes;
Wizard.defaultProps = defaultProps;
Wizard.childContextTypes = childContextTypes;

export default Wizard;
