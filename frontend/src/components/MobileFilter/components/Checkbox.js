/**
 * MobileFilterCheckbox
 */

import React from 'react';
import PropTypes from 'prop-types';
import { FormattedMessage, injectIntl, intlShape } from 'react-intl';
import cx from 'classnames';
import _ from 'lodash';

import { messageShape } from 'core/evt-prop-types';
import MobileCheckboxIcon from 'components/MobileCheckboxIcon';
import '../styles.scss';

const propTypes = {
  intl: intlShape.isRequired,
  label: PropTypes.oneOfType([
    messageShape,
    PropTypes.string,
    PropTypes.arrayOf(messageShape),
    PropTypes.arrayOf(PropTypes.string),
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

class MobileFilterCheckbox extends React.PureComponent {
  constructor(props) {
    super(props);

    this.checkboxName = `${props.name}-${props.value}`;
  }

  renderIcon() {
    return <MobileCheckboxIcon checked={this.props.checked} />;
  }

  renderLabel() {
    const { label, intl: { formatMessage } } = this.props;

    if (_.isString(label)) {
      return label;
    } else if (_.isArray(label)) {
      return _.isString(label[0])
        ? label.join(', ')
        : label.map(formatMessage).join(', ');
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
    } = this.props;

    const styleName = cx('checkbox', {
      'checkbox--disabled': disabled,
    });

    return (
      <label
        htmlFor={this.checkboxName}
        styleName={styleName}
        className={className}
        style={style}
      >
        <input
          type="checkbox"
          styleName="checkbox__input"
          id={this.checkboxName}
          name={this.checkboxName}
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

MobileFilterCheckbox.propTypes = propTypes;
MobileFilterCheckbox.defaultProps = defaultProps;

export default injectIntl(MobileFilterCheckbox);
