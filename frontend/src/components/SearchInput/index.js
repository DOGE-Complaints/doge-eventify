/**
 *
 * SearchInput
 *
 */

import React from 'react';
import PropTypes from 'prop-types';
import { injectIntl, intlShape } from 'react-intl';

import { words } from 'commonMessages';
import { messageShape } from 'core/evt-prop-types';
import Icon from 'components/Icon';

import { Container, Input, Icons, SearchIconBtn } from './components';

const propTypes = {
  intl: intlShape.isRequired,
  onChange: PropTypes.func.isRequired,
  name: PropTypes.string.isRequired,

  value: PropTypes.string,
  onFocus: PropTypes.func,
  onBlur: PropTypes.func,
  onKeyUp: PropTypes.func,
  onKeyDown: PropTypes.func,
  onClear: PropTypes.func,
  placeholderIntl: messageShape,
  className: PropTypes.string,
  style: PropTypes.object,
  embedded: PropTypes.bool,
};
const defaultProps = {
  value: '',
  onFocus: null,
  onBlur: null,
  onKeyUp: null,
  onKeyDown: null,
  onClear: null,
  placeholderIntl: words.search,
  className: null,
  style: null,
  embedded: false,
};

function SearchInput(props) {
  const {
    name,
    value,
    ref,
    type,
    role,
    onChange,
    onFocus,
    onBlur,
    onKeyUp,
    onKeyDown,
    onClear,
    placeholderIntl,
    style,
    className,
    embedded,
    intl: { formatMessage },
  } = props;

  const inputProps = {
    name,
    value,
    ref,
    type,
    role,
    onChange,
    onFocus,
    onBlur,
    onKeyUp,
    onKeyDown,
    placeholder: formatMessage(placeholderIntl),
  };

  return (
    <Container embedded={embedded} className={className} style={style}>
      <Input {...inputProps} />
      <Icons showCross={value && value.length}>
        <SearchIconBtn onClick={onChange} tabIndex="-1">
          <Icon name="search" color="green" fontSize="20px" />
        </SearchIconBtn>

        <SearchIconBtn onClick={onClear} tabIndex="-1">
          <Icon name="cross" color="green" fontSize="18px" />
        </SearchIconBtn>
      </Icons>
    </Container>
  );
}

SearchInput.propTypes = propTypes;
SearchInput.defaultProps = defaultProps;

export default injectIntl(SearchInput);
