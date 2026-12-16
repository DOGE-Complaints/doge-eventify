import PropTypes from 'prop-types';
import { intlShape } from 'react-intl';
import _noop from 'lodash/noop';
import _get from 'lodash/get';

import { messageShape } from 'core/evt-prop-types';
import { actionsMessages, phrases } from 'commonMessages';

const commonPropTypes = {
  intl: intlShape.isRequired,
  titleIntl: messageShape.isRequired,
  onSelect: PropTypes.func.isRequired,
  onUnselect: PropTypes.func.isRequired,

  onApply: PropTypes.func,
  onClear: PropTypes.func,
  onFocus: PropTypes.func,
  onBlur: PropTypes.func,
  selected: PropTypes.arrayOf(PropTypes.object),
  getOptionValue: PropTypes.func,
  getOptionLabel: PropTypes.func,
  inputPlaceholderIntl: messageShape,
  noResultsIntl: messageShape,
  embeddedVariant: PropTypes.bool,
  showOptionCheckbox: PropTypes.bool,
};

export const commonDefaultProps = {
  onClear: null,
  onApply: null,
  onFocus: _noop,
  onBlur: _noop,
  selected: [],
  getOptionValue: option => _get(option, 'value'),
  getOptionLabel: option => _get(option, 'label'),
  inputPlaceholderIntl: actionsMessages.typeToSearch,
  noResultsIntl: phrases.noResultsFound,
  embeddedVariant: false,
  showOptionCheckbox: true,
};

export default commonPropTypes;
