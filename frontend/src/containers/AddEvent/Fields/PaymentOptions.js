import PropTypes from 'prop-types';
import React from 'react';
import { connect } from 'react-redux';
import { Field, formValueSelector } from 'redux-form';
import _ from 'lodash';

import { makeSelectPlaces, makeSelectAddresses } from 'services/api/selectors';
import renderFieldError from 'components/FieldError/render';
import Label from 'components/Label';
import FromControl from 'components/FormControl';
import Translate from 'containers/Translate';
import PaymentOptionSelect from 'containers/PaymentOptionSelect';
import { FORM_NAME } from '../constants';

const renderPaymentOptionSelect = props => {
  const { input, meta, disabled, ...restProps } = props;
  const value = input.value;
  const selectProps = {
    ...restProps,
    onChange: input.onChange,
    name: input.name,
    value,
    invalid: meta.touched && meta.invalid,
    disabled,
  };
  return <PaymentOptionSelect {...selectProps} />;
};

renderPaymentOptionSelect.propTypes = {
  input: PropTypes.object.isRequired,
  meta: PropTypes.object.isRequired,
};

function PaymentOptions({ name, ...restProps }) {
  return (
    <Field
      {...restProps}
      type="select-multiple"
      name={name}
      component={renderPaymentOptionSelect}
    />
  );
}

PaymentOptions.propTypes = {
  name: PropTypes.string,
};

PaymentOptions.defaultProps = {
  name: 'paymentOptions',
};

function PaymentOptionsPerLocation({
  locations,
  hasMultipleLocations,
  disabled,
}) {
  return (
    <div>
      {hasMultipleLocations &&
        locations.map((location, index) => {
          const key =
            location.key ||
            location.id ||
            `${location.addressId}${location.placeId}`;
          return (
            <FromControl key={key}>
              <Label>
                {`${index + 1}. `}
                {location.place && (
                  <span>
                    <Translate value={location.place.title} />,{' '}
                  </span>
                )}
                {location.address}
              </Label>

              <PaymentOptions
                name={`locations[${index}].paymentOptions`}
                disabled={disabled}
              />

              <Field
                name={`locations[${index}].paymentOptions`}
                component={renderFieldError}
              />
            </FromControl>
          );
        })}
      {!hasMultipleLocations && (
        <FromControl>
          <PaymentOptions name="paymentOptions" disabled={disabled} />

          <Field name="paymentOptions" component={renderFieldError} />
        </FromControl>
      )}
    </div>
  );
}

PaymentOptionsPerLocation.propTypes = {
  hasMultipleLocations: PropTypes.bool,
  locations: PropTypes.array,
};

PaymentOptionsPerLocation.defaultProps = {
  hasMultipleLocations: false,
  locations: [],
};

const locationsSelector = formValueSelector(FORM_NAME);
const placesSelector = makeSelectPlaces();
const addressesSelector = makeSelectAddresses();

export default connect(state => {
  const places = placesSelector(state);
  const addresses = addressesSelector(state);
  const locations = _.map(locationsSelector(state, 'locations'), loc => ({
    ...loc,
    place: _.get(places, _.get(loc, 'placeId')),
    address: _.get(addresses, [_.get(loc, 'addressId'), 'address']),
  }));
  return {
    locations,
    hasMultipleLocations: locations.length > 1,
  };
}, null)(PaymentOptionsPerLocation);
