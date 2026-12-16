/**
 * UncontrolledCollapse
 */

import PropTypes from 'prop-types';

import React from 'react';
import cx from 'classnames';
import _ from 'lodash';
import shallowequal from 'shallowequal';

import Collapse from './Collapse';
import './styles.scss';

class UncontrolledCollapse extends React.Component {
  constructor(props) {
    super(props);

    this.state = {
      isOpened: props.defaultIsOpened,
    };
  }

  shouldComponentUpdate(nextProps, nextState) {
    const {
      springConfig,
      forceInitialAnimation,
      hasNestedCollapse,
      fixedHeight,
      theme,
      style,
      children,
      id,
      unmountClosed,
      optimizePaint,
    } = this.props;
    const { isOpened } = this.state;

    return _.some([
      nextState.isOpened !== isOpened,
      nextProps.forceInitialAnimation !== forceInitialAnimation,
      nextProps.hasNestedCollapse !== hasNestedCollapse,
      nextProps.fixedHeight !== fixedHeight,
      nextProps.id !== id,
      nextProps.unmountClosed !== unmountClosed,
      nextProps.optimizePaint !== optimizePaint,
      !shallowequal(nextProps.theme, theme),
      !shallowequal(nextProps.style, style),
      !shallowequal(nextProps.springConfig, springConfig),
      !_.isEqual(nextProps.children, children),
    ]);
  }

  onTriggerClick = e => {
    e.stopPropagation();

    this.setState({
      isOpened: !this.state.isOpened,
    });
  };

  render() {
    const {
      springConfig,
      forceInitialAnimation,
      hasNestedCollapse,
      fixedHeight,
      id,
      style,
      onRender,
      onRest,
      onMeasure,
      children,
      renderTrigger,
      unmountClosed,
      optimizePaint,
    } = this.props;

    const collapseProps = {
      isOpened: this.state.isOpened,
      springConfig,
      forceInitialAnimation,
      hasNestedCollapse,
      fixedHeight,
      style,
      onRender,
      onRest,
      onMeasure,
      unmountClosed,
      optimizePaint,
    };

    const triggerStyleName = cx('trigger', {
      'trigger--is-open': this.state.isOpened,
    });

    const styleName = cx({
      'uncontrolled-collapse': optimizePaint,
    });

    return (
      <div id={id} styleName={styleName}>
        {renderTrigger ? (
          renderTrigger({
            onClick: this.onTriggerClick,
            isOpen: this.state.isOpened,
          })
        ) : (
          <div styleName="trigger-container">
            <button
              type="button"
              styleName={triggerStyleName}
              onClick={this.onTriggerClick}
            />
            <div
              styleName="heading-container"
              onClick={this.onTriggerClick}
              role="button"
              tabIndex={0}
            >
              {this.props.heading}
            </div>
            {_.isFunction(this.props.renderWithHeader) && (
              <div styleName="with-heading-container">
                {this.props.renderWithHeader()}
              </div>
            )}
          </div>
        )}

        <Collapse {...collapseProps}>{children}</Collapse>
      </div>
    );
  }
}

UncontrolledCollapse.propTypes = {
  heading: PropTypes.node,
  defaultIsOpened: PropTypes.bool,
  renderTrigger: PropTypes.func,
  id: PropTypes.string,
  optimizePaint: PropTypes.bool,
  ...Collapse.PropTypes,
  renderWithHeader: PropTypes.func,
};

UncontrolledCollapse.defaultProps = {
  defaultIsOpened: true,
  renderTrigger: null,
  id: null,
  optimizePaint: false,
  ...Collapse.defaultProps,
  renderWithHeader: null,
};

export default UncontrolledCollapse;
