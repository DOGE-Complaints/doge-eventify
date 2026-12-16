/**
 * AgeCategoryOptionsField
 */

import PropTypes from 'prop-types';

import React from 'react';
import { FormattedMessage } from 'react-intl';
import { identity } from 'lodash';
import Immutable from 'seamless-immutable';

import { Row, Col } from 'components/Grid';
import Tooltip from 'components/Tooltip';
import FieldError from 'components/FieldError';
import CheckboxButton from 'components/CheckboxButton';
import { AgeCategoryEnum } from 'core/evt-enums';
import './styles.scss';

const propTypes = {
  input: PropTypes.object.isRequired,
  meta: PropTypes.object.isRequired,

  disabled: PropTypes.bool,
};

const defaultProps = {
  disabled: false,
};

class AgeCategoryOptionsField extends React.PureComponent {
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

  renderOption = ageCategoryEnum => {
    const { input, disabled } = this.props;
    const value = this.getValue();
    const id = `${input.name}_${ageCategoryEnum.name}`;
    const name = `${input.name}.${ageCategoryEnum.name}`;
    const label = <FormattedMessage {...ageCategoryEnum.translate} />;
    const tooltip = <FormattedMessage {...ageCategoryEnum.translateNumeric} />;
    const checked = value.includes(ageCategoryEnum.name);
    return (
      <Tooltip
        key={id}
        getTooltipContainer={identity}
        overlay={tooltip}
        size="small"
        type="dark"
      >
        <Col styleName="option-col" auto>
          <CheckboxButton
            styleName="option"
            value={ageCategoryEnum.name}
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
    const { invalid, touched, error } = this.props.meta;
    return (
      <div>
        <Row>{AgeCategoryEnum.enumValues.map(this.renderOption)}</Row>
        {invalid && touched && error && <FieldError>{error}</FieldError>}
      </div>
    );
  }
}

AgeCategoryOptionsField.propTypes = propTypes;
AgeCategoryOptionsField.defaultProps = defaultProps;

export default AgeCategoryOptionsField;
