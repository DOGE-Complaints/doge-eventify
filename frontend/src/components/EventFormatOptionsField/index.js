/**
 * EventFormatOptionsField
 */

import PropTypes from 'prop-types';

import React from 'react';
import _ from 'lodash';

import { Row, Col } from 'components/Grid';
import Label from 'components/Label';
import CheckboxButton from 'components/CheckboxButton';
import Translate from 'containers/Translate';
import withFormats from 'containers/Formats';
import FieldError from 'components/FieldError';
import './styles.scss';

const propTypes = {
  input: PropTypes.object.isRequired,
  meta: PropTypes.object.isRequired,

  formatsTree: PropTypes.array,
  readOnly: PropTypes.bool,
};

const defaultProps = {
  formatsTree: [],
  readOnly: false,
};

class EventFormatOptionsField extends React.PureComponent {
  renderOption = format => {
    const { input, readOnly } = this.props;
    const name = `${input.name}_${format.id}`;
    const label = <Translate value={format.title} />;
    const checked = format.id === _.toNumber(input.value);

    return (
      <Col key={name} xs={4} md={3} styleName="option">
        <CheckboxButton
          type="radio"
          onChange={input.onChange}
          value={format.id}
          checked={checked}
          label={label}
          name={name}
          id={name}
          readOnly={readOnly}
        />
      </Col>
    );
  };

  renderGroup = formatsGroup => {
    const groupLabel = <Translate value={formatsGroup.title} />;

    return (
      <div key={formatsGroup.id} styleName="group">
        <Label>{groupLabel}</Label>
        <Row>{formatsGroup.children.map(this.renderOption)}</Row>
      </div>
    );
  };

  render() {
    const { formatsTree } = this.props;
    const { invalid, touched, error } = this.props.meta;

    return (
      <div>
        {formatsTree.map(this.renderGroup)}
        {invalid && touched && error && <FieldError>{error}</FieldError>}
      </div>
    );
  }
}

EventFormatOptionsField.propTypes = propTypes;
EventFormatOptionsField.defaultProps = defaultProps;

export default withFormats(EventFormatOptionsField);
