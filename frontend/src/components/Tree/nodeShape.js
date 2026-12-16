import PropTypes from 'prop-types';

const nodeShape = PropTypes.object;

const nodeShapeWithChildren = PropTypes.oneOfType([
  PropTypes.shape(nodeShape),
  PropTypes.shape({
    ...nodeShape,
    children: PropTypes.arrayOf(nodeShape),
  }),
]);

export default nodeShapeWithChildren;
