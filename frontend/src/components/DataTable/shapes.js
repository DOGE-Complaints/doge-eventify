import PropTypes from 'prop-types';

const columnShape = PropTypes.shape({
  id: PropTypes.string.isRequired, // id of column
  label: PropTypes.node.isRequired, // render into cell
  selector: PropTypes.oneOfType([PropTypes.string, PropTypes.func]).isRequired,
  extraData: PropTypes.object,
  sortable: PropTypes.bool,
  sortFunc: PropTypes.oneOfType([
    PropTypes.oneOf(['default', 'length']),
    PropTypes.func,
  ]),

  styles: PropTypes.object,

  component: PropTypes.oneOfType([PropTypes.func, PropTypes.string]),
});

const messageShape = PropTypes.shape({
  id: PropTypes.string.isRequired,
  description: PropTypes.string,
  defaultMessage: PropTypes.string,
});

const actionShape = PropTypes.shape({
  onClick: PropTypes.func.isRequired,
  isVisible: PropTypes.func.isRequired,

  iconProps: PropTypes.object,
  message: messageShape,
});

const sortDataShape = PropTypes.shape({
  column: PropTypes.number,
  order: PropTypes.string,
});

export { columnShape, actionShape, sortDataShape };
