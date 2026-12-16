import PropTypes from 'prop-types';
import _noop from 'lodash/noop';

const propTypes = {
  instance: PropTypes.object.isRequired,

  onExportToCalendar: PropTypes.func,
  onSaveEvent: PropTypes.func,

  className: PropTypes.string,
  style: PropTypes.object,
  withoutLink: PropTypes.bool,
  openInNewTab: PropTypes.bool,
  isEmbedded: PropTypes.bool,
};

export const defaultProps = {
  onExportToCalendar: _noop,
  onSaveEvent: _noop,
  className: null,
  style: null,
  withoutLink: false,
  openInNewTab: false,
  isEmbedded: false,
};

export default propTypes;
