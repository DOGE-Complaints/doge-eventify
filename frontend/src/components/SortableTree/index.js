/**
 *
 * SortableTree
 *
 */

import React from 'react';
import PropTypes from 'prop-types';
import ReactSortableTree, { changeNodeAtPath } from 'react-sortable-tree';
import _ from 'lodash';
import shortid from 'shortid';

import Node from './Node';
import './styles.scss';

const propTypes = {
  tree: PropTypes.arrayOf(PropTypes.object).isRequired,
  onChange: PropTypes.func.isRequired,

  searchMethod: PropTypes.func,
  searchQuery: PropTypes.string,
  searchFocusOffset: PropTypes.number,
  searchFinishCallback: PropTypes.func,

  id: PropTypes.string,
  getNodeKey: PropTypes.func,
  generateNodeProps: PropTypes.func,
  onNodeTitleClick: PropTypes.func,
  onNodeCheckboxChange: PropTypes.func,
  onMoveNode: PropTypes.func,
  canDrag: PropTypes.oneOfType([PropTypes.func, PropTypes.bool]),
  canDrop: PropTypes.func,
  extraNodeContentRenderer: PropTypes.func,
  maxDepth: PropTypes.number,
  className: PropTypes.string,
  rowsListClassName: PropTypes.string,
  style: PropTypes.object,
  dndType: PropTypes.string,
};
const defaultProps = {
  searchMethod: null,
  searchQuery: null,
  searchFocusOffset: null,
  searchFinishCallback: null,
  id: null,
  getNodeKey: ({ node }) => node.id,
  onMoveNode: null,
  canDrag: true,
  canDrop: null,
  generateNodeProps: null,
  onNodeTitleClick: null,
  onNodeCheckboxChange: null,
  extraNodeContentRenderer: null,
  maxDepth: 2,
  className: null,
  rowsListClassName: null,
  style: null,
  dndType: null,
};

class SortableTree extends React.PureComponent {
  constructor(props) {
    super(props);

    this.treeId = this.props.id || shortid.generate();
  }

  onMoveNode = event => {
    this.props.onMoveNode({
      ...event,
      treeId: this.treeId,
    });
  };

  onNodeCheckboxChange = ({ node: targetNode, path }) => {
    const { tree, onChange, getNodeKey, onNodeCheckboxChange } = this.props;

    const treeData = changeNodeAtPath({
      treeData: tree,
      path,
      newNode: ({ node }) => ({ ...node, checked: !node.checked }),
      getNodeKey,
    });

    onChange(treeData);

    if (_.isFunction(onNodeCheckboxChange)) {
      onNodeCheckboxChange({ ...targetNode, checked: !targetNode.checked });
    }
  };

  generateNodeProps = params => {
    const {
      generateNodeProps,
      onNodeTitleClick,
      extraNodeContentRenderer,
      searchQuery,
    } = this.props;

    let returnValue = {
      searchQuery,
      title: _.get(params, 'node.title'),
      treeId: this.treeId,
      onTitleClick: onNodeTitleClick,
      onCheckboxChange: this.onNodeCheckboxChange,
      extraContentRenderer: extraNodeContentRenderer,
    };

    if (_.isFunction(generateNodeProps)) {
      returnValue = {
        ...returnValue,
        ...generateNodeProps(params),
      };
    }

    return returnValue;
  };

  render() {
    const {
      onMoveNode,
      tree,
      getNodeKey,
      maxDepth,
      onChange,
      style,
      className,
      rowsListClassName,
      dndType,
      searchMethod,
      searchQuery,
      searchFocusOffset,
      searchFinishCallback,
      canDrag,
      canDrop,
    } = this.props;
    const reactVirtualizedListProps = _.isString(rowsListClassName)
      ? { className: rowsListClassName }
      : null;
    const handleMoveNode = _.isFunction(onMoveNode) ? this.onMoveNode : null;

    return (
      <div
        id={this.treeId}
        styleName="container"
        className={className}
        style={style}
      >
        <ReactSortableTree
          treeData={tree}
          getNodeKey={getNodeKey}
          onChange={onChange}
          nodeContentRenderer={Node}
          generateNodeProps={this.generateNodeProps}
          maxDepth={maxDepth}
          rowHeight={49}
          scaffoldBlockPxWidth={0}
          slideRegionSize={100}
          dndType={dndType}
          onMoveNode={handleMoveNode}
          searchMethod={searchMethod}
          searchQuery={searchQuery}
          searchFocusOffset={searchFocusOffset}
          searchFinishCallback={searchFinishCallback}
          reactVirtualizedListProps={reactVirtualizedListProps}
          canDrag={canDrag}
          canDrop={canDrop}
        />
      </div>
    );
  }
}

SortableTree.propTypes = propTypes;
SortableTree.defaultProps = defaultProps;

export default SortableTree;
