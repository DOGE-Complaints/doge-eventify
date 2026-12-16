import PropTypes from 'prop-types';
import React from 'react';
import { connect } from 'react-redux';
import moment from 'moment';

import { InputSlider } from 'components/Slider';
import { makeSelectAddEventDefaultDuration } from '../selectors';
import { changeDefaultDuration } from '../actions';

const formatDuration = durationMinutes => {
  const duration = moment.duration(durationMinutes, 'm');
  let hours = duration.hours();
  if (hours < 10) hours = `0${hours}`;
  let minutes = duration.minutes();
  if (minutes.toString().length === 1) minutes = `0${minutes}`;
  return `${hours}:${minutes}`;
};

function DefaultDuration({ defaultValue, onChange, disabled }) {
  return (
    <InputSlider
      step={5}
      min={5}
      max={720}
      formatValue={formatDuration}
      defaultValue={defaultValue}
      onSave={disabled ? () => {} : onChange}
      disabled={disabled}
      name="defaultDuration"
    />
  );
}

DefaultDuration.propTypes = {
  defaultValue: PropTypes.number.isRequired,
  onChange: PropTypes.func.isRequired,
};

DefaultDuration.defaultProps = {};

export default connect(
  state => ({
    defaultValue: makeSelectAddEventDefaultDuration()(state),
  }),
  dispatch => ({
    onChange: newValue => {
      dispatch(changeDefaultDuration(newValue));
    },
  }),
)(DefaultDuration);
