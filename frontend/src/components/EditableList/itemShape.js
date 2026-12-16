import PropTypes from 'prop-types';

export default PropTypes.shape({
  id: PropTypes.number.isRequried,
  value: PropTypes.string.isRequired,
  pending: PropTypes.bool,
  error: PropTypes.bool,
});
