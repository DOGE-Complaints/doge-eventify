/**
 *
 * SelectTimeButton
 */

import PropTypes from 'prop-types';

import React from 'react';
import { FormattedMessage, injectIntl, intlShape } from 'react-intl';
import _ from 'lodash';
import shortId from 'shortid';

import Button from 'components/Button';
import { showSelectTimeModal } from './actions';
import { getNodes, makeSelectedArray, reduceResult, getChecked } from './utils';
import messages from './messages';
import './styles.scss';

const propTypes = {
  intl: intlShape.isRequired,
  input: PropTypes.object.isRequired,

  options: PropTypes.array,
  className: PropTypes.string,
};

const defaultProps = {
  options: [],
  className: '',
};

export class SelectTimeButton extends React.PureComponent {
  constructor(props) {
    super(props);

    this.state = {
      formattedNodes: [],
      selected: [],
    };
  }

  UNSAFE_componentWillMount() {
    const { input, options } = this.props;

    this.updateState(input, options);
  }

  UNSAFE_componentWillReceiveProps(nextProps) {
    const { input, options } = nextProps;

    this.updateState(input, options);
  }

  updateState = (input, options) => {
    const { intl } = this.props;

    const formattedNodes = getNodes(intl, options);
    const checked = getChecked(input.value);
    const selected = makeSelectedArray(formattedNodes, checked);

    this.setState({
      formattedNodes,
      selected,
    });
  };

  handleSave = checked => {
    const { formattedNodes } = this.state;
    const { input, options } = this.props;

    const values = reduceResult(options, checked);
    const selected = makeSelectedArray(formattedNodes, checked);

    this.setState({
      selected,
    });

    input.onChange(values);
  };

  showSelectTimeModal = () => {
    const { formattedNodes } = this.state;
    const { input } = this.props;
    const checked = getChecked(input.value);
    const reducedChecked = checked.reduce(
      (acc, checkedItem) =>
        _.some(formattedNodes, ({ children }) =>
          _.some(children, child => child.id === checkedItem),
        ) // check if there is new options, but input.value stores selected sessions from old options.
          ? [...acc, checkedItem]
          : acc,
      [],
    );

    showSelectTimeModal(formattedNodes, checked, this.handleSave);
  };

  render() {
    const { className } = this.props;
    const { selected } = this.state;

    const buttonLabel = _.isEmpty(selected)
      ? messages.selectTimeSessions
      : messages.editTimeSessions;

    return (
      <div className={className}>
        <div styleName="selected-sessions">
          <ul>
            {selected.map(session => (
              <li key={shortId.generate()}>{session}</li>
            ))}
          </ul>
        </div>
        <Button type="success" onClick={this.showSelectTimeModal}>
          <FormattedMessage {...buttonLabel} />
        </Button>
      </div>
    );
  }
}

SelectTimeButton.propTypes = propTypes;
SelectTimeButton.defaultProps = defaultProps;

export default injectIntl(SelectTimeButton);
