import PropTypes from 'prop-types';
import React from 'react';
import { FormattedMessage } from 'react-intl';
import blacklist from 'blacklist';
import { noop } from 'lodash';

import { actionsMessages } from 'commonMessages';
import Button from 'components/Button';
import Popover from 'components/Popover';
import Slider from './Slider';
import './styles.scss';

class OverlaySlider extends React.Component {
  constructor(props) {
    super(props);

    this.state = {
      value: this.props.defaultValue,
    };
  }

  renderSlider = ({ hide }) => {
    const { onClose, onSave, ...restProps } = this.props;
    const sliderProps = blacklist(restProps, 'trigger', 'onClose', 'onSave');

    return (
      <div styleName="overlay-slider-content">
        <Slider
          {...sliderProps}
          value={this.state.value}
          styleName="slider--overlay"
          onChange={value => {
            this.setState({ value });
          }}
          defaultValue={this.props.defaultValue}
        />
        <div styleName="overlay-slider-content-footer">
          <Button
            type="default"
            styleName="overlay-slider-content-button"
            onClick={() => {
              onClose();
              hide();
            }}
          >
            <FormattedMessage {...actionsMessages.cancelText} />
          </Button>
          <Button
            type="success"
            styleName="overlay-slider-content-button"
            onClick={() => {
              onSave(this.state.value);
              hide();
            }}
          >
            <FormattedMessage {...actionsMessages.saveText} />
          </Button>
        </div>
      </div>
    );
  };

  render() {
    const { trigger, disabled } = this.props;
    return (
      <Popover overlay={this.renderSlider} disabled={disabled}>
        <div
          role="button"
          tabIndex={0}
          onKeyPress={e => {
            const { value } = this.state;
            if (e.key === '+') {
              const newVal = value + 5;
              if (newVal <= this.props.max) {
                this.setState({
                  value: newVal,
                });
              }
            } else if (e.key === '-') {
              const newVal = value - 5;
              if (newVal >= this.props.min) {
                this.setState({
                  value: newVal,
                });
              }
            }
          }}
        >
          {trigger(this.state.value)}
        </div>
      </Popover>
    );
  }
}

OverlaySlider.propTypes = {
  trigger: PropTypes.func,
  onSave: PropTypes.func,
  onClose: PropTypes.func,
  ...Slider.propTypes,
};

OverlaySlider.defaultProps = {
  onSave: noop,
  onClose: noop,
  trigger: noop,
};

export default OverlaySlider;
