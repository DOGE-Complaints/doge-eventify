import PropTypes from 'prop-types';

export const mainMaxWidth = 792;

export const fieldTypes = ['text', 'textarea', 'email', 'number'];

export const fieldShape = PropTypes.shape({
  title: PropTypes.string,
  description: PropTypes.string,
  type: PropTypes.oneOf(fieldTypes),
});

export const newFieldDefaults = {
  id: 'new',
  title: null,
  description: null,
  type: null,
};
