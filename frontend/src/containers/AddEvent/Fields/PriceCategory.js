import PropTypes from 'prop-types';
import React from 'react';
import { Field } from 'redux-form';

import PriceCategorySelect from 'containers/PriceCategorySelect';

const renderPriceCategorySelect = props => {
  const { input, meta, ...restProps } = props;
  const value = input.value;
  const selectProps = {
    ...restProps,
    onChange: input.onChange,
    name: input.name,
    value,
    invalid: meta.touched && meta.invalid,
  };

  return <PriceCategorySelect {...selectProps} />;
};

renderPriceCategorySelect.propTypes = {
  input: PropTypes.object.isRequired,
  meta: PropTypes.object.isRequired,
};

function PriceCategory({ name, ...restProps }) {
  return (
    <Field
      {...restProps}
      type="select"
      name={name}
      component={renderPriceCategorySelect}
    />
  );
}

PriceCategory.propTypes = {
  name: PropTypes.string,
};

PriceCategory.defaultProps = {
  name: 'priceCategory',
};

export default PriceCategory;
