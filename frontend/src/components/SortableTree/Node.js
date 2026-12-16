/**
 *
 * SortableTreeNode
 *
 */

import React from 'react';
import PropTypes from 'prop-types';
import _ from 'lodash';
import cx from 'classnames';
import { isDescendant } from 'react-sortable-tree';

import Translate from 'containers/Translate';
import Checkbox from 'components/Checkbox';
import './styles.scss';

const propTypes = {
  node: PropTypes.object.isRequired,
  treeId: PropTypes.string.isRequired,
  path: PropTypes.arrayOf(
    PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
  ).isRequired,
  treeIndex: PropTypes.number.isRequired,
  title: PropTypes.object.isRequired,
  isSearchMatch: PropTypes.bool,
  isSearchFocus: PropTypes.bool,
  canDrag: PropTypes.bool,
  toggleChildrenVisibility: PropTypes.func,
  className: PropTypes.string,
  style: PropTypes.object,
  onTitleClick: PropTypes.func,
  onCheckboxChange: PropTypes.func,
  extraContentRenderer: PropTypes.func,
  searchQuery: PropTypes.string,

  // Drag and drop API functions
  connectDragPreview: PropTypes.func.isRequired,
  connectDragSource: PropTypes.func.isRequired,
  isDragging: PropTypes.bool.isRequired,
  didDrop: PropTypes.bool.isRequired,
  draggedNode: PropTypes.object,
  canDrop: PropTypes.bool,
  busy: PropTypes.bool,
};
const defaultProps = {
  searchQuery: null,
  isSearchMatch: false,
  isSearchFocus: false,
  canDrag: false,
  toggleChildrenVisibility: null,
  className: null,
  style: null,
  onTitleClick: null,
  onCheckboxChange: null,
  extraContentRenderer: null,

  draggedNode: PropTypes.object,
  canDrop: false,
  busy: false,
};

class SortableTreeNode extends React.PureComponent {
  onClickArrow = e => {
    e.preventDefault();
    const { node, path, toggleChildrenVisibility } = this.props;
    toggleChildrenVisibility({ node, path });
  };

  onCheckboxChange = () => {
    const { node, path, treeIndex, onCheckboxChange } = this.props;

    onCheckboxChange({ node, path, treeIndex });
  };

  onTitleClick = e => {
    e.preventDefault();
    const { node, path, onTitleClick } = this.props;
    onTitleClick({ node, path });
  };

  renderArrow() {
    const { node, toggleChildrenVisibility } = this.props;
    const hasChildren = _.isArray(node.children) && !_.isEmpty(node.children);
    const renderArrow = hasChildren && _.isFunction(toggleChildrenVisibility);

    if (!renderArrow) return null;

    const styleName = cx('node__arrow', {
      'node__arrow--expanded': node.expanded,
    });

    return (
      <button
        type="button"
        styleName={styleName}
        onClick={this.onClickArrow}
        aria-label={node.expanded ? 'Collapse' : 'Expand'}
      >
        <svg
          width="10px"
          height="6px"
          viewBox="0 0 10 6"
          version="1.1"
          xmlns="http://www.w3.org/2000/svg"
        >
          <g fill="inherit">
            <polygon points="0 0 10 2.44249065e-15 5 6" />
          </g>
        </svg>
      </button>
    );
  }

  renderCheckbox() {
    const { node, treeIndex, treeId, onCheckboxChange } = this.props;

    if (!_.isFunction(onCheckboxChange)) return null;

    const name = `srtr-row-checkbox-${treeIndex}-${treeId}`;
    const checked = _.get(node, 'checked', false);

    return (
      <div styleName="node__checkbox">
        <Checkbox
          name={name}
          checked={checked}
          onChange={this.onCheckboxChange}
        />
      </div>
    );
  }

  renderDepthBlock() {
    const depthBlockWidth = 30 * (this.props.path.length - 1);
    const depthBlockStyle = {
      minWidth: depthBlockWidth,
      width: depthBlockWidth,
    };

    return <div styleName="node__depth-block" style={depthBlockStyle} />;
  }

  renderDragHandler() {
    const { connectDragSource } = this.props;

    return connectDragSource(<div styleName="node__drag-handler" />);
  }

  renderTitle() {
    const { title, onTitleClick, searchQuery } = this.props;
    const Component = _.isFunction(onTitleClick) ? 'button' : 'div';
    const componentProps = _.isFunction(onTitleClick)
      ? { onClick: this.onTitleClick }
      : {};

    return (
      <div styleName="node__title">
        <Component {...componentProps} styleName="node__title__element">
          <Translate
            value={title}
            highlight={_.size(searchQuery) > 0}
            highlightString={searchQuery}
          />
        </Component>
      </div>
    );
  }

  render() {
    const {
      node,
      style,
      className,
      isDragging,
      draggedNode,
      didDrop,
      connectDragPreview,
      extraContentRenderer,
      isSearchMatch,
      isSearchFocus,
      canDrag,
      busy,
    } = this.props;

    const hasChildren = _.isArray(node.children) && !_.isEmpty(node.children);
    const isDraggedDescendant = draggedNode && isDescendant(draggedNode, node);
    const isLandingPadActive = !didDrop && isDragging;

    const styleName = cx('node', {
      'node--search-match': isSearchMatch,
      'node--search-focus': isSearchFocus,
      'node--busy': busy,
    });

    const innerStyleName = cx('node__inner', {
      'node__inner--landing-pad-active': isLandingPadActive,
    });

    const innerStyle = {
      opacity: isDraggedDescendant ? 0.32 : 1,
    };

    return (
      <div styleName={styleName} className={className} style={style}>
        {this.renderDepthBlock()}

        {connectDragPreview(
          <div styleName={innerStyleName} style={innerStyle}>
            {canDrag && this.renderDragHandler()}

            {hasChildren && this.renderArrow()}

            {this.renderCheckbox()}

            {this.renderTitle()}

            {_.isFunction(extraContentRenderer) && (
              <div>{extraContentRenderer({ node })}</div>
            )}
          </div>,
        )}
      </div>
    );
  }
}

SortableTreeNode.propTypes = propTypes;
SortableTreeNode.defaultProps = defaultProps;

export default SortableTreeNode;
