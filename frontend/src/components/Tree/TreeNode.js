import PropTypes from 'prop-types';
import React from 'react';
import cx from 'classnames';

import Checkbox from 'components/Checkbox';
import Collapse from 'components/Collapse';
import './styles.scss';

const propTypes = {
  checked: PropTypes.number.isRequired,
  expanded: PropTypes.bool.isRequired,
  label: PropTypes.oneOfType([PropTypes.string, PropTypes.object]).isRequired,
  optimisticToggle: PropTypes.bool.isRequired,
  treeId: PropTypes.string.isRequired,
  value: PropTypes.oneOfType([PropTypes.string, PropTypes.number]).isRequired,
  onCheck: PropTypes.func.isRequired,
  onExpand: PropTypes.func.isRequired,

  children: PropTypes.node,
  rawChildren: PropTypes.arrayOf(PropTypes.object),
  className: PropTypes.string,
  parentClass: PropTypes.string,
  leafClass: PropTypes.string,
  disabled: PropTypes.bool,
  disableChildrenTags: PropTypes.bool,
  isDesktop: PropTypes.bool,
};

const defaultProps = {
  children: null,
  rawChildren: null,
  className: '',
  parentClass: '',
  leafClass: '',
  disabled: false,
  disableChildrenTags: false,
  isDesktop: false,
};

class TreeNode extends React.Component {
  constructor(props) {
    super(props);

    this.onCheck = this.onCheck.bind(this);
    this.onExpand = this.onExpand.bind(this);
  }

  onCheck() {
    let isChecked = false;

    // Toggle off state to checked
    if (this.props.checked === 0) {
      isChecked = true;
    }

    // Toggle partial state based on model
    if (this.props.checked === 2) {
      isChecked = this.props.optimisticToggle;
    }

    this.props.onCheck({
      value: this.props.value,
      checked: isChecked,
      children: this.props.rawChildren,
    });
  }

  onExpand() {
    this.props.onExpand({
      value: this.props.value,
      expanded: !this.props.expanded,
    });
  }

  hasChildren() {
    return this.props.rawChildren !== null;
  }

  renderCollapseButtonIcon = isDesktop =>
    isDesktop ? (
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 18 18"
        styleName="toggle__icon"
      >
        <g fill="none" fillRule="evenodd">
          <path stroke="currentColor" d="M.5.5h17v17H.5z" />
          <g fill="currentColor">
            <path d="M3 8h12v2H3z" />
            <path d="M8 3h2v12H8z" styleName="toggle__icon__vertical-line" />
          </g>
        </g>
      </svg>
    ) : (
      <svg
        width="24"
        height="24"
        xmlns="http://www.w3.org/2000/svg"
        styleName="toggle__icon"
      >
        <g fill="none" fillRule="evenodd">
          <path stroke="currentColor" d="M.5.5h23v23H.5z" />
          <path fill="currentColor" d="M4 11h16v2H4z" />
          <path
            fill="currentColor"
            d="M11 4h2v16h-2z"
            styleName="toggle__icon__vertical-line"
          />
        </g>
      </svg>
    );

  renderCollapseButton() {
    if (!this.hasChildren()) {
      return <span styleName="fake-arrow" />;
    }

    const { isDesktop, expanded } = this.props;
    const styleName = cx('toggle', {
      'toggle--collapsed': !expanded,
    });

    return (
      <button type="button" styleName={styleName} onClick={this.onExpand}>
        {this.renderCollapseButtonIcon(isDesktop)}
      </button>
    );
  }

  renderCheckbox() {
    const { checked, treeId, label, value, disabled, isDesktop } = this.props;
    const checkboxId = `${treeId}-${value}`;

    return (
      <Checkbox
        id={checkboxId}
        name={checkboxId}
        checked={checked === 1}
        indeterminate={checked === 2}
        label={label}
        onChange={this.onCheck}
        disabled={disabled}
        isMobile={!isDesktop}
      />
    );
  }

  renderChildren() {
    if (!this.hasChildren()) {
      return null;
    }

    return (
      <Collapse
        isOpened={this.props.expanded}
        unmountClosed
        hasNestedCollapse
        forceInitialAnimation
      >
        <div styleName="node__children">{this.props.children}</div>
      </Collapse>
    );
  }

  render() {
    const { parentClass, leafClass, disableChildrenTags } = this.props;
    const hasChildren = this.hasChildren();
    const className = cx(this.props.className, {
      [parentClass]: hasChildren,
      [leafClass]: !hasChildren,
    });

    return (
      <div styleName="node" className={className}>
        <div styleName="node__inner">
          {disableChildrenTags || this.renderCollapseButton()}

          {this.renderCheckbox()}
        </div>

        {this.renderChildren()}
      </div>
    );
  }
}

TreeNode.propTypes = propTypes;
TreeNode.defaultProps = defaultProps;

export default TreeNode;
