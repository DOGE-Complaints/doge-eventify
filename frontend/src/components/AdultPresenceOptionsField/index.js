/**
 * AdultPresenceOptionsField
 */

import React from 'react';
import PropTypes from 'prop-types';
import { FormattedMessage } from 'react-intl';
import _ from 'lodash';

import { Row, Col } from 'components/Grid';
import CheckboxButton from 'components/CheckboxButton';
import { AdultPresenceEnum } from 'core/evt-enums';
import './styles.scss';

class AdultPresenceOptionsField extends React.Component {
  shouldComponentUpdate(nextProps) {
    const { input, disabled } = this.props;

    return (
      nextProps.disabled !== disabled || !_.isEqual(input, nextProps.input)
    );
  }

  componentWillUnmount() {
    this.props.input.onChange(null);
  }

  render() {
    const { input, disabled } = this.props;
    const inputValueEnum = AdultPresenceEnum.enumValueOf(input.value);

    return (
      <Row>
        {AdultPresenceEnum.enumValues.map(enumValue => {
          const name = `${input.name}.${enumValue.name}`;
          const label = <FormattedMessage {...enumValue.translate} />;
          const checked = enumValue === inputValueEnum;

          return (
            <Col styleName="option-col" key={name} auto>
              <CheckboxButton
                styleName="option"
                onChange={input.onChange}
                value={enumValue.name}
                checked={checked}
                disabled={disabled}
                type="radio"
                label={label}
                name={name}
                id={name}
              />
            </Col>
          );
        })}
      </Row>
    );
  }
}

AdultPresenceOptionsField.propTypes = {
  input: PropTypes.object.isRequired,

  disabled: PropTypes.bool,
};

AdultPresenceOptionsField.defaultProps = {
  disabled: false,
};

export default AdultPresenceOptionsField;
