/**
 * Tag
 */

import PropTypes from 'prop-types';

import React from 'react';
import classNames from 'classnames';
import _ from 'lodash';

import Translate from 'containers/Translate';
import Icon from 'components/Icon';
import './styles.scss';

class Tag extends React.Component {
  onRemove = event => {
    event.preventDefault();
    event.stopPropagation();
    this.props.onRemove(this.props.value);
  };

  handleMouseDown = event => {
    if (event.type === 'mousedown' && event.button !== 0) {
      return;
    }
    if (this.props.onClick) {
      event.stopPropagation();
      this.props.onClick(this.props.value, event);
      return;
    }
    if (this.props.value.href) {
      event.stopPropagation();
    }
  };

  handleTouchEndRemove = event => {
    // Check if the view is being dragged, In this case
    // we don't want to fire the click event (because the user only wants to scroll)
    if (this.dragging) return;

    // Fire the mouse events
    this.onRemove(event);
  };

  handleTouchMove = () => {
    // Set a flag that the view is being dragged
    this.dragging = true;
  };

  handleTouchStart = () => {
    // Set a flag that the view is not being dragged
    this.dragging = false;
  };

  renderRemoveButton() {
    const renderNothing = this.props.disabled || !this.props.onRemove;
    return renderNothing ? (
      ''
    ) : (
      <button
        type="button"
        styleName="tag_remove"
        onClick={this.onRemove}
        onMouseDown={this.onRemove}
        onTouchEnd={this.handleTouchEndRemove}
        onTouchStart={this.handleTouchStart}
        onTouchMove={this.handleTouchMove}
      >
        <Icon name="cross" fontSize="12px" />
      </button>
    );
  }

  renderLabel() {
    const { onClick, value } = this.props;
    const styleName = 'tag-label';
    const translateValue = _.get(value, 'translateValue');
    const children = _.isObject(translateValue) ? (
      <Translate value={translateValue} />
    ) : (
      this.props.children
    );
    return onClick ? (
      <a
        styleName={styleName}
        href={this.props.value.href}
        target={this.props.value.target}
        onMouseDown={this.handleMouseDown}
        onTouchEnd={this.handleMouseDown}
      >
        {children}
      </a>
    ) : (
      <span styleName={styleName}>{children}</span>
    );
  }

  render() {
    const tagStyleNames = classNames('tag', {
      'tag--with-remove': !this.props.disabled && this.props.onRemove,
      'tag--disabled': this.props.disabled,
    });

    return (
      <div styleName={tagStyleNames} className={this.props.className}>
        {this.renderLabel()}
        {this.renderRemoveButton()}
      </div>
    );
  }
}

Tag.propTypes = {
  value: PropTypes.object.isRequired,

  children: PropTypes.node,
  onRemove: PropTypes.func,
  onClick: PropTypes.func,
  disabled: PropTypes.bool,
  className: PropTypes.string,
};

Tag.defaultProps = {
  children: null,
  onRemove: _.noop,
  onClick: _.noop,
  className: '',
  disabled: false,
};

export default Tag;
