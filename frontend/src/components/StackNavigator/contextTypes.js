import PropTypes from 'prop-types';

export const stackNavigatorShape = PropTypes.shape({
  screen: PropTypes.shape({
    name: PropTypes.string,
  }),
  screens: PropTypes.objectOf(PropTypes.object),
  push: PropTypes.func,
  pop: PropTypes.func,
});

export default { stackNavigatorShape };
