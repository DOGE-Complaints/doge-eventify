import PropTypes from 'prop-types';
import React from 'react';
import { Field, FieldArray } from 'redux-form';

import FormControl from 'components/FormControl';
import { Row, Col } from 'components/Grid';
import Collapse from 'components/Collapse';
import renderCheckbox from 'components/Checkbox/render';

import Days from './Days';
import SimplifiedSpecificDates from './SimplifiedSpecificDates';
import messages from '../messages';

const spacer = <div style={{ paddingTop: 4 }} />;

function renderSpecificDates({ disabled }) {
  return (
    <div>
      <Row>
        <Col xs={9} sm={6} md={8} style={{ maxWidth: 272 }}>
          <FormControl
            labelIntlMessage={messages.specificDatesPickerLabel}
            withStar
          >
            <Days name="specificDatesInRegular" disabled={disabled} />
          </FormControl>
        </Col>
      </Row>
      <SimplifiedSpecificDates disabled={disabled} />
    </div>
  );
}

function renderSpecificDatesCollapse({ input: { value }, disabled }) {
  return (
    <Collapse isOpened={value} forceInitialAnimation={value} hasNestedCollapse>
      {spacer}
      <FieldArray
        name="specificDatesInRegular"
        component={renderSpecificDates}
        disabled={disabled}
      />
    </Collapse>
  );
}

function SpecificDatesInRegular({ disabled }) {
  return (
    <div>
      <Field
        name="showSpecificDatesInRegular"
        labelIntl={messages.specificDatesCheckboxLabel}
        component={renderCheckbox}
      />

      <Field
        name="showSpecificDatesInRegular"
        disabled={disabled}
        component={renderSpecificDatesCollapse}
      />
    </div>
  );
}

SpecificDatesInRegular.propTypes = {
  disabled: PropTypes.bool,
};

SpecificDatesInRegular.defaultProps = {
  disabled: false,
};

export default SpecificDatesInRegular;
