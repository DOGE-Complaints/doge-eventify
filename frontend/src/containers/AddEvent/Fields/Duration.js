import PropTypes from 'prop-types';
import React from 'react';
import moment from 'moment';
import { Field } from 'redux-form';

import InputText from 'components/InputText';
import OverlaySlider from 'components/Slider/OverlaySlider';

const renderDuration = field => {
  const { input, formatValue } = field;
  const value = input.value;
  const dur = moment.duration(+value, 'm');
  const inputVal = `${dur.get('hours')}h ${dur.get('minutes')}m`;
  return (
    <OverlaySlider
      step={5}
      min={5}
      max={720}
      formatValue={formatValue}
      onShow={input.onFocus}
      onHide={input.onBlur}
      defaultValue={value}
      onSave={input.onChange}
      trigger={() => (
        <InputText
          name={`${input.name}_visual`}
          onChange={() => {}}
          value={inputVal}
          alignValue="center"
        />
      )}
    />
  );
};

function Duration(props) {
  return <Field {...props} component={renderDuration} />;
}

Duration.propTypes = {};

Duration.defaultProps = {};

export default Duration;
