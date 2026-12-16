/**
 *
 * StackNavigator
 *
 */

import React from 'react';
import PropTypes from 'prop-types';
import { connect } from 'react-redux';
import _ from 'lodash';

import { routerActions } from 'core/router';
import { stackNavigatorShape } from './contextTypes';
import './styles.scss';

const propTypes = {
  screens: PropTypes.objectOf(
    PropTypes.shape({
      view: PropTypes.func,
    }),
  ).isRequired,
  goBack: PropTypes.func.isRequired,

  renderHeader: PropTypes.func,
  renderFooter: PropTypes.func,
  initialScreen: PropTypes.string,
};

const defaultProps = {
  renderHeader: null,
  renderFooter: null,
  initialScreen: null,
};

const childContextTypes = {
  stackNavigator: stackNavigatorShape,
};

class StackNavigator extends React.PureComponent {
  constructor(props) {
    super(props);

    const initialScreen = props.initialScreen || _.first(_.keys(props.screens));
    this.state = {
      stack: [initialScreen],
    };
  }

  getChildContext() {
    return {
      stackNavigator: {
        topScreen: this.getTopScreen(),
        screens: this.props.screens,
        stack: [...this.state.stack],
        pop: this.pop,
        push: this.push,
        props: this.props,
      },
    };
  }

  componentDidUpdate(prevProps, prevState) {
    if (!_.isEqual(this.state.stack, prevState.stack) && window) {
      window.scrollTo(0, 0);
    }
  }

  getTopScreen = () => _.last(this.state.stack);

  push = screen => {
    this.setState({
      stack: [...this.state.stack, screen],
    });
  };

  pop = () => {
    const stack = _.slice(this.state.stack, 0, -1);

    if (_.isEmpty(stack)) {
      this.props.goBack();
    } else {
      this.setState({
        stack,
      });
    }
  };

  renderTopScreen() {
    const { screens } = this.props;
    const topScreen = this.getTopScreen();

    if (!topScreen) return null;
    const { view: View } = _.get(screens, topScreen, {});
    const childContext = this.getChildContext();

    return <View {...childContext} />;
  }

  render() {
    const { renderHeader, renderFooter } = this.props;
    const { stack } = this.state;
    const childContext = this.getChildContext();

    return (
      !_.isEmpty(stack) && (
        <div>
          {_.isFunction(renderHeader) && renderHeader(childContext)}

          {this.renderTopScreen()}

          {_.isFunction(renderFooter) && renderFooter(childContext)}
        </div>
      )
    );
  }
}

StackNavigator.propTypes = propTypes;
StackNavigator.defaultProps = defaultProps;
StackNavigator.childContextTypes = childContextTypes;

export default connect(null, { goBack: routerActions.goBack })(StackNavigator);
