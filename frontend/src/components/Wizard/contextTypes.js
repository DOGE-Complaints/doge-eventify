import PropTypes from 'prop-types';

export const wizardShape = PropTypes.shape({
  step: PropTypes.shape({
    name: PropTypes.string,
  }),
  steps: PropTypes.arrayOf(PropTypes.object),
  next: PropTypes.func,
  previous: PropTypes.func,
  jumpToStep: PropTypes.func,
  pending: PropTypes.bool,
  startPending: PropTypes.func,
  stopPending: PropTypes.func,
  renderPending: PropTypes.func,
});

export const wizardInit = PropTypes.func;

export default {
  wizard: wizardShape,
  wizardInit,
};
