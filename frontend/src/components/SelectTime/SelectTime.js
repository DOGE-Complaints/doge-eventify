/**
 *
 * SelectTime
 */

import PropTypes from 'prop-types';

import React from 'react';
import { FormattedMessage } from 'react-intl';
import shortId from 'shortid';
import _ from 'lodash';

import Tree from 'components/Tree';
import { actionsMessages } from 'commonMessages';
import { Row, Col } from 'components/Grid';
import Button from 'components/Button';
import { makeSelectedArray } from './utils';
import messages from './messages';
import './styles.scss';

const propTypes = {
  nodes: PropTypes.array.isRequired,
  onHide: PropTypes.func.isRequired,
  onSave: PropTypes.func.isRequired,

  initialChecked: PropTypes.array,
};

const defaultProps = {
  initialChecked: [],
};

export class SelectTime extends React.PureComponent {
  constructor(props) {
    super(props);

    this.state = {
      checked: [],
      expanded: [],
    };
  }

  componentDidMount() {
    const { nodes, initialChecked } = this.props;
    const parentNodesIds = _.map(nodes, 'id');

    this.setState({
      checked: initialChecked,
      expanded: parentNodesIds,
    });
  }

  handleExpand = expanded => {
    this.setState({
      expanded,
    });
  };

  handleSave = () => {
    const { checked } = this.state;
    const { onSave, onHide } = this.props;

    onSave(checked);
    onHide();
  };

  handleTreeNodeCheck = values => {
    this.setState({
      checked: values,
    });
  };

  render() {
    const { nodes, onHide } = this.props;
    const { checked, expanded } = this.state;

    const selected = makeSelectedArray(nodes, checked);
    const message = _.isEmpty(checked)
      ? messages.selectSessions
      : messages.selected;

    return (
      <div>
        <div styleName="tree-container">
          <div styleName="selected-container">
            <FormattedMessage {...message} />
            <br />
            <ul>
              {selected.map(session => (
                <li key={shortId.generate()}>{session}</li>
              ))}
            </ul>
          </div>

          <Tree
            nodes={nodes}
            labelKey="nodeLabel"
            valueKey="id"
            checked={checked}
            onCheck={this.handleTreeNodeCheck}
            expanded={expanded}
            onExpand={this.handleExpand}
            autoSelectChildren
          />
        </div>

        <Row end="xs">
          <Col auto>
            <Button type="success" onClick={this.handleSave} size="medium">
              <FormattedMessage {...actionsMessages.saveText} />
            </Button>
          </Col>
          <Col auto>
            <Button type="info" onClick={onHide} size="medium">
              <FormattedMessage {...actionsMessages.cancelText} />
            </Button>
          </Col>
        </Row>
      </div>
    );
  }
}

SelectTime.propTypes = propTypes;
SelectTime.defaultProps = defaultProps;

export default SelectTime;
