import PropTypes from 'prop-types';
import React from 'react';
import { Field } from 'redux-form';

import ContactsSelect from 'containers/ContactsSelect';

const renderContactsSelect = props => {
  const { input, meta, ...restProps } = props;
  const value = input.value;
  const selectProps = {
    ...restProps,
    onChange: input.onChange,
    name: input.name,
    value,
    invalid: meta.touched && meta.invalid,
  };

  return <ContactsSelect {...selectProps} />;
};

renderContactsSelect.propTypes = {
  input: PropTypes.object.isRequired,
  meta: PropTypes.object.isRequired,
};

function Contacts({ name, ...restProps }) {
  return (
    <Field
      {...restProps}
      type="select-multiple"
      name={name}
      component={renderContactsSelect}
    />
  );
}

Contacts.propTypes = {
  name: PropTypes.string,
};

Contacts.defaultProps = {
  name: 'contacts',
};

export default Contacts;
