import PropTypes from 'prop-types';

// I18n message descriptor
export const messageShape = PropTypes.shape({
  id: PropTypes.string.isRequired,
  description: PropTypes.string,
  defaultMessage: PropTypes.string,
});

export default {
  messageShape,
};
