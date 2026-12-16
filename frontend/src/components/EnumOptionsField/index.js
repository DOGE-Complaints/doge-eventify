/**
 * EnumOptionsField
 */

import PropTypes from 'prop-types';

import React from 'react';
import { FormattedHTMLMessage } from 'react-intl';
import { identity } from 'lodash';
import Immutable from 'seamless-immutable';

import { Row, Col } from 'components/Grid';
import Tooltip from 'components/Tooltip';
import FieldError from 'components/FieldError';
import CheckboxButton from 'components/CheckboxButton';
import './styles.scss';

const propTypes = {
  enumCls: PropTypes.func.isRequired,
  input: PropTypes.object.isRequired,
  meta: PropTypes.object.isRequired,

  disabled: PropTypes.bool,
};

const defaultProps = {
  disabled: false,
};

class EnumOptionsField extends React.PureComponent {
  onChange = ({ target }) => {
    const { onChange } = this.props.input;
    const value = this.getValue();
    let newValue;

    if (target.checked) {
      newValue = value.concat(Immutable.from(target.value));
    } else {
      newValue = value.filter(o => o !== target.value);
    }

    return onChange(newValue);
  };

  getValue() {
    return this.props.input.value || Immutable.from([]);
  }

  renderOption = enumValue => {
    const { input, disabled } = this.props;
    const value = this.getValue();
    const id = `${input.name}_${enumValue.name}`;
    const name = `${input.name}.${enumValue.name}`;
    const label = <FormattedHTMLMessage {...enumValue.translate} />;
    const tooltip = <FormattedHTMLMessage {...enumValue.descTranslate} />;
    const checked = value.includes(enumValue.name);
    return (
      <Tooltip
        key={id}
        getTooltipContainer={identity}
        overlay={tooltip}
        size="small"
        type="dark"
      >
        <Col xs={3} sm={3} styleName="option">
          <CheckboxButton
            value={enumValue.name}
            onChange={this.onChange}
            checked={checked}
            disabled={disabled}
            type="checkbox"
            label={label}
            name={name}
            id={id}
          />
        </Col>
      </Tooltip>
    );
  };

  render() {
    const { enumCls } = this.props;
    const { invalid, error } = this.props.meta;

    return (
      <div>
        <Row>{enumCls.enumValues.map(this.renderOption)}</Row>
        {invalid && error && <FieldError>{error}</FieldError>}
      </div>
    );
  }
}

EnumOptionsField.propTypes = propTypes;
EnumOptionsField.defaultProps = defaultProps;

export default EnumOptionsField;
