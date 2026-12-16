/**
 * MobileFilterRadio
 */

import React from 'react';
import PropTypes from 'prop-types';
import { FormattedMessage, injectIntl, intlShape } from 'react-intl';
import cx from 'classnames';
import _ from 'lodash';

import { messageShape } from 'core/evt-prop-types';
import '../styles.scss';

const propTypes = {
  intl: intlShape.isRequired,
  label: PropTypes.oneOfType([
    messageShape,
    PropTypes.string,
    PropTypes.arrayOf(messageShape),
  ]).isRequired,
  name: PropTypes.string.isRequired,
  value: PropTypes.oneOfType([PropTypes.string, PropTypes.number]).isRequired,
  onChange: PropTypes.func.isRequired,

  checked: PropTypes.bool,
  disabled: PropTypes.bool,
  className: PropTypes.string,
  style: PropTypes.object,
};

const defaultProps = {
  checked: false,
  value: '',
  disabled: false,
  className: null,
  style: null,
};

class MobileFilterRadio extends React.PureComponent {
  constructor(props) {
    super(props);

    this.radioId = `${props.name}-${props.value}`;
  }

  renderIcon() {
    const styleName = cx('checkbox__icon', {
      'checkbox__icon--checked': this.props.checked,
    });

    return (
      <span styleName={styleName}>
        <svg width="24" height="24" viewBox="0 0 24 24">
          <g fill="none" fillRule="evenodd">
            <circle
              stroke="#DCDBDB"
              strokeWidth="1.3333"
              cx="12"
              cy="12"
              r="11.3333"
            />
            <circle
              styleName="checkbox__icon__daw"
              fill="currentColor"
              cx="12"
              cy="12"
              r="7"
            />
          </g>
        </svg>
      </span>
    );
  }

  renderLabel() {
    const { label, intl: { formatMessage } } = this.props;

    if (_.isString(label)) {
      return label;
    } else if (_.isArray(label)) {
      return label.map(formatMessage).join(', ');
    } else if (_.isObject(label)) {
      return <FormattedMessage {...label} />;
    }

    return null;
  }

  render() {
    const {
      className,
      style,
      label,
      onChange,
      checked,
      disabled,
      value,
      name,
    } = this.props;

    const styleName = cx('checkbox', {
      'checkbox--disabled': disabled,
    });

    return (
      <label
        htmlFor={this.radioId}
        styleName={styleName}
        className={className}
        style={style}
      >
        <input
          type="radio"
          styleName="checkbox__input"
          id={this.radioId}
          name={name}
          onChange={onChange}
          value={value}
          checked={checked}
          disabled={disabled}
        />

        {this.renderIcon()}

        <span styleName="checkbox__label">{this.renderLabel()}</span>
      </label>
    );
  }
}

MobileFilterRadio.propTypes = propTypes;
MobileFilterRadio.defaultProps = defaultProps;

export default injectIntl(MobileFilterRadio);
