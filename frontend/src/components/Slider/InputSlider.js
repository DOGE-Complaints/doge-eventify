import PropTypes from 'prop-types';
import React from 'react';
import { injectIntl, intlShape } from 'react-intl';
import _ from 'lodash';
import moment from 'moment';

import { dateTime } from 'commonMessages';
import InputText from 'components/InputText';
import OverlaySlider from './OverlaySlider';
import './styles.scss';

class InputSlider extends React.Component {
  constructor(props) {
    super(props);

    this.state = {
      inputValue: this.props.defaultValue,
    };
  }

  onSave = newValue => {
    this.props.onSave(newValue);
    this.setState({
      inputValue: newValue,
    });
  };

  renderInput = () => {
    const { intl: { formatMessage } } = this.props;
    const dur = moment.duration(+this.state.inputValue, 'm');
    const inputVal = formatMessage(dateTime.timeHM, {
      hours: _.toString(dur.get('hours')),
      minutes: _.toString(dur.get('minutes')),
    });
    return (
      <InputText
        onChange={_.noop}
        name={this.props.name}
        value={inputVal}
        alignValue="center"
      />
    );
  };

  render() {
    return (
      <OverlaySlider
        {...this.props}
        onSave={this.onSave}
        trigger={this.renderInput}
      />
    );
  }
}

InputSlider.propTypes = {
  name: PropTypes.string.isRequired,
  intl: intlShape.isRequired,
  ...OverlaySlider.propTypes,
};

export default injectIntl(InputSlider);
