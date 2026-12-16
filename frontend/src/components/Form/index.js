/**
 * Form
 */

import PropTypes from 'prop-types';

import React from 'react';

import './styles.scss';

const makeKeyPressHandler = onKeyPressEnter => e => {
  if (e.key === 'Enter' && e.target.tagName.toLowerCase() !== 'textarea') {
    e.preventDefault();

    if (onKeyPressEnter) onKeyPressEnter();
  }
};

function Form({
  handleSubmit,
  children,
  className,
  onKeyPressEnter,
  autocomplete,
}) {
  /* eslint-disable jsx-a11y/no-noninteractive-element-interactions */
  const handleKeyPress = makeKeyPressHandler(onKeyPressEnter);
  return (
    <form
      styleName="form"
      className={className}
      onSubmit={handleSubmit}
      onKeyPress={handleKeyPress}
      autoComplete={autocomplete}
    >
      {children}
    </form>
  );
  /* eslint-enable jsx-a11y/no-noninteractive-element-interactions */
}

Form.propTypes = {
  handleSubmit: PropTypes.func,
  children: PropTypes.node,
  className: PropTypes.string,
  onKeyPressEnter: PropTypes.func,
  autocomplete: PropTypes.string,
};
Form.defaultProps = {
  handleSubmit: null,
  children: null,
  className: null,
  onKeyPressEnter: null,
  autocomplete: null,
};

export default Form;
