import PropTypes from 'prop-types';
import React from 'react';
import shortid from 'shortid';
import _ from 'lodash';

import { withViewport } from 'core/responsive';

import TreeNode from './TreeNode';

const propTypes = {
  nodes: PropTypes.arrayOf(PropTypes.object).isRequired,

  labelKey: PropTypes.string,
  valueKey: PropTypes.string,
  checked: PropTypes.arrayOf(
    PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
  ),
  expanded: PropTypes.arrayOf(
    PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
  ),
  name: PropTypes.string,
  nameAsArray: PropTypes.bool,
  optimisticToggle: PropTypes.bool,
  onCheck: PropTypes.func,
  onExpand: PropTypes.func,
  className: PropTypes.string,
  nodeClass: PropTypes.string,
  nodeParentClass: PropTypes.string,
  nodeLeafClass: PropTypes.string,
  autoSelectChildren: PropTypes.bool,
  disabled: PropTypes.bool,
  disableChildrenTags: PropTypes.bool,
  isDesktop: PropTypes.bool,
};

const defaultProps = {
  labelKey: 'label',
  valueKey: 'value',
  checked: [],
  expanded: [],
  name: undefined,
  nameAsArray: false,
  nodes: [],
  optimisticToggle: true,
  onCheck: _.noop,
  onExpand: _.noop,
  className: '',
  nodeClass: '',
  nodeParentClass: '',
  nodeLeafClass: '',
  disabled: false,
  autoSelectChildren: false,
  disableChildrenTags: false,
  isDesktop: false,
};

class Tree extends React.Component {
  constructor(props) {
    super(props);

    this.id = `tree-${shortid.generate()}`;
  }

  onCheck = node => {
    const { checked, onCheck } = this.props;

    onCheck(this.toggleChecked([...checked], node, node.checked));
  };

  onExpand = node => {
    const { expanded, onExpand } = this.props;

    onExpand(this.toggleNode([...expanded], node, node.expanded));
  };

  getFormattedNodes(nodes) {
    const { checked, expanded, valueKey, labelKey } = this.props;

    return nodes.map(node => {
      const value = _.get(node, valueKey);
      const label = _.get(node, labelKey);
      const formatted = { ...node, value, label };

      formatted.checked = checked.indexOf(value) > -1;
      formatted.expanded = expanded.indexOf(value) > -1;

      if (Array.isArray(node.children) && node.children.length > 0) {
        formatted.children = this.getFormattedNodes(formatted.children);
      } else {
        formatted.children = null;
      }

      return formatted;
    });
  }

  getCheckState(node) {
    if (node.children === null) {
      return node.checked ? 1 : 0;
    } else if (this.isEveryChildChecked(node)) {
      return 1;
    } else if (this.isSomeChildChecked(node)) {
      return 2;
    } else {
      return node.checked ? 1 : 0;
    }
  }

  toggleChecked(checked, node, isChecked) {
    const { autoSelectChildren } = this.props;

    if (autoSelectChildren && node.children !== null) {
      // Percolate check status down to all children
      node.children.forEach(child => {
        this.toggleChecked(checked, child, isChecked);
      });
    } else {
      this.toggleNode(checked, node, isChecked);
    }

    return checked;
  }

  toggleNode(list, node, toggleValue) {
    const value = _.get(node, 'value');
    const index = list.indexOf(value);

    if (index > -1 && !toggleValue) {
      list.splice(index, 1);
    } else if (index === -1 && toggleValue) {
      list.push(value);
    }

    return list;
  }

  isEveryChildChecked(node) {
    return node.children.every(child => {
      if (child.children !== null) {
        return this.isEveryChildChecked(child);
      }

      return child.checked;
    });
  }

  isSomeChildChecked(node) {
    return node.children.some(child => {
      if (child.children !== null) {
        return this.isSomeChildChecked(child);
      }

      return child.checked;
    });
  }

  renderTreeNodes(nodes) {
    const treeNodes = nodes.map((node, index) => {
      const value = _.get(node, 'value');
      const label = _.get(node, 'label');
      const key = `${index}-${value}`;
      const checked = this.getCheckState(node);
      const children = this.renderChildNodes(node);
      return (
        <TreeNode
          key={key}
          checked={checked}
          expanded={node.expanded}
          label={label}
          optimisticToggle={this.props.optimisticToggle}
          rawChildren={node.children}
          treeId={this.id}
          value={value}
          onCheck={this.onCheck}
          onExpand={this.onExpand}
          className={this.props.nodeClass}
          parentClass={this.props.nodeParentClass}
          leafClass={this.props.nodeLeafClass}
          disabled={this.props.disabled}
          disableChildrenTags={this.props.disableChildrenTags}
          isDesktop={this.props.isDesktop}
        >
          {children}
        </TreeNode>
      );
    });

    return <div>{treeNodes}</div>;
  }

  renderChildNodes(node) {
    if (node.children !== null) {
      return this.renderTreeNodes(node.children);
    }

    return null;
  }

  renderHiddenInput() {
    if (this.props.name === undefined) {
      return null;
    }

    if (this.props.nameAsArray) {
      return this.renderArrayHiddenInput();
    }

    return this.renderJoinedHiddenInput();
  }

  renderArrayHiddenInput() {
    return this.props.checked.map(value => {
      const name = `${this.props.name}[]`;

      return <input key={value} name={name} type="hidden" value={value} />;
    });
  }

  renderJoinedHiddenInput() {
    const checked = this.props.checked.join(',');

    return <input name={this.props.name} type="hidden" value={checked} />;
  }

  render() {
    const nodes = this.getFormattedNodes(this.props.nodes);
    const treeNodes = this.renderTreeNodes(nodes);
    return (
      <div className={this.props.className}>
        {this.renderHiddenInput()}
        {treeNodes}
      </div>
    );
  }
}

Tree.propTypes = propTypes;
Tree.defaultProps = defaultProps;

export default withViewport({
  createProps: viewport => ({ isDesktop: viewport.isDesktop }),
})(Tree);
