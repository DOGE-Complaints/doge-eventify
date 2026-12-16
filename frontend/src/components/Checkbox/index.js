/**
 * Checkbox
 */

import PropTypes from 'prop-types';

import React from 'react';
import { FormattedMessage } from 'react-intl';
import cx from 'classnames';
import { noop, isObject } from 'lodash';

import Translate from 'containers/Translate';
import MobileCheckboxIcon from 'components/MobileCheckboxIcon';
import Icon from 'components/Icon';

import './styles.scss';

class Checkbox extends React.PureComponent {
  handleChange = e => {
    const { onChange, indeterminate } = this.props;
    onChange(e, indeterminate);
  };

  render() {
    const {
      checked,
      disabled,
      labelPosition,
      name,
      value,
      indeterminate,
      labelClass,
      children,
      withStart,
      labelIntl,
      bgColor,
      isMobile,
    } = this.props;

    let label;
    if (isObject(labelIntl)) {
      label = <FormattedMessage {...labelIntl} />;
    } else if (isObject(this.props.label)) {
      label = <Translate value={this.props.label} />;
    } else {
      label = this.props.label;
    }

    const labelBefore = labelPosition === 'before';

    const labelStyleName = cx('label', {
      'label--mobile': isMobile,
    });

    const iconStyleName = cx('icon', {
      'icon--checked': checked,
      'icon--indeterminate': indeterminate && !checked,
      'icon--disabled': disabled,
      'icon--after': labelBefore,
      'icon--green': bgColor === 'green',
      'icon--purple': bgColor === 'purple',
      'icon--orange': bgColor === 'orange',
      'icon--blue': bgColor === 'blue',
      'icon--pink': bgColor === 'pink',
    });

    const titleStyleName = cx('title', {
      'title--before': labelBefore,
      'title--custom': children,
    });
    const labelContent = children || label;
    const title = labelContent ? (
      <span className={labelClass} styleName={titleStyleName}>
        {labelContent}
      </span>
    ) : null;

    return (
      <label htmlFor={name} styleName={labelStyleName}>
        <input
          type="checkbox"
          styleName="input"
          id={name}
          name={name}
          value={value}
          checked={checked}
          onChange={this.handleChange}
          disabled={disabled}
        />
        {isMobile ? (
          <span styleName="icon-wrap">
            <MobileCheckboxIcon checked={checked} />
          </span>
        ) : (
          <span styleName="icon-wrap">
            <span styleName={iconStyleName}>
              <Icon name="check" styleName="icon__daw" />
            </span>
          </span>
        )}
        {title}
        {withStart && <span styleName="star"> *</span>}
      </label>
    );
  }
}

Checkbox.propTypes = {
  label: PropTypes.oneOfType([PropTypes.string, PropTypes.object]),
  labelIntl: PropTypes.object,
  labelClass: PropTypes.string,
  name: PropTypes.string.isRequired,
  value: PropTypes.oneOfType([
    PropTypes.string,
    PropTypes.bool,
    PropTypes.number,
  ]),
  checked: PropTypes.bool.isRequired,
  indeterminate: PropTypes.bool,
  onChange: PropTypes.func,
  labelPosition: PropTypes.oneOf(['before', 'after']),
  disabled: PropTypes.bool,
  children: PropTypes.node,
  withStart: PropTypes.bool,
  bgColor: PropTypes.oneOf(['green', 'purple', 'orange', 'blue', 'pink']),
  isMobile: PropTypes.bool,
};

Checkbox.defaultProps = {
  label: null,
  labelIntl: null,
  labelClass: '',
  labelPosition: 'after',
  disabled: false,
  indeterminate: false,
  value: '',
  children: null,
  onChange: noop,
  withStart: false,
  bgColor: null,
  isMobile: false,
};

export default Checkbox;
