/**
 *
 * SelectSessionsTree
 */

import PropTypes from 'prop-types';

import React from 'react';
import { injectIntl, intlShape } from 'react-intl';
import _ from 'lodash';

import Tree from 'components/Tree';
import { prepareNodes, prepareCheckedIds, prepareCheckedValue } from './utils';

const propTypes = {
  intl: intlShape.isRequired,
  nodes: PropTypes.arrayOf(PropTypes.object).isRequired,
  checked: PropTypes.array.isRequired,
  onChange: PropTypes.func.isRequired,

  className: PropTypes.string,
};

const defaultProps = {
  className: '',
};

export class SelectSessionsTree extends React.PureComponent {
  constructor(props) {
    super(props);

    this.state = {
      nodes: [],
      preparedNodes: [],
      expanded: [],
    };
  }

  static getDerivedStateFromProps(nextProps, prevState) {
    const nodesHaveNotChanged = _.every(nextProps.nodes, node =>
      _.find(prevState.nodes, ['id', node.id]),
    );
    if (nodesHaveNotChanged) return null;

    const preparedNodes = prepareNodes(nextProps.intl, nextProps.nodes);

    return {
      nodes: nextProps.nodes,
      preparedNodes,
    };
  }

  componentDidMount() {
    const { intl, nodes } = this.props;
    const preparedNodes = prepareNodes(intl, nodes);

    this.setState({
      nodes,
      preparedNodes,
    });
  }

  handleExpand = expanded => {
    this.setState({
      expanded,
    });
  };

  handleTreeNodeCheck = value => {
    const { onChange } = this.props;
    const preparedValue = prepareCheckedValue(value);

    onChange(preparedValue);
  };

  render() {
    const { checked, className } = this.props;
    const { preparedNodes, expanded } = this.state;

    const preparedChecked = prepareCheckedIds(preparedNodes, checked);

    return (
      <Tree
        className={className}
        nodes={preparedNodes}
        labelKey="nodeLabel"
        valueKey="id"
        checked={preparedChecked}
        onCheck={this.handleTreeNodeCheck}
        expanded={expanded}
        onExpand={this.handleExpand}
        autoSelectChildren
      />
    );
  }
}

SelectSessionsTree.propTypes = propTypes;
SelectSessionsTree.defaultProps = defaultProps;

export default injectIntl(SelectSessionsTree);
