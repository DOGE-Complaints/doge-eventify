import PropTypes from 'prop-types';
import React from 'react';
import { Field } from 'redux-form';

import Icon from 'components/Icon';
import { Row, Col } from 'components/Grid';
import renderInputText from 'components/InputText/render';
import renderSelect from 'components/Select/render';
import { required } from 'utils/validator';
import { ageCategorySelectOptions } from './constants';
import { ageNormalize, parseSelectValue, formatSelectValue } from './utils';
import messages from './messages';

const propTypes = {
  name: PropTypes.string.isRequired,
  index: PropTypes.number.isRequired,
  onDelete: PropTypes.func.isRequired,

  submitting: PropTypes.bool,
  activeLang: PropTypes.string,
};

const defaultProps = {
  submitting: false,
  activeLang: null,
};

class ManagePriceCategoriesFormField extends React.PureComponent {
  render() {
    const { name, index, onDelete, activeLang, submitting } = this.props;

    return (
      <Row key={name} style={{ marginTop: 8 }} middle="xs">
        <Col xs={3}>
          <Field
            name={`${name}.title.${activeLang}`}
            placeholderIntl={messages.editFormNamePlaceholder}
            type="text"
            component={renderInputText}
            validate={required}
          />
        </Col>
        <Col xs={5}>
          <Field
            name={`${name}.ageCategories`}
            type="select-multiple"
            options={ageCategorySelectOptions}
            component={renderSelect}
            highlight={false}
            parse={parseSelectValue}
            format={formatSelectValue}
            multi
          />
        </Col>
        <Col xs={1}>
          <Field
            name={`${name}.ageFrom`}
            type="text"
            normalize={ageNormalize}
            component={renderInputText}
            placeholderIntl={messages.editFormMinAgeLabel}
            size="xs"
            alignValue="center"
          />
        </Col>
        <Col xs={1}>
          <Field
            name={`${name}.ageTo`}
            type="text"
            normalize={ageNormalize}
            component={renderInputText}
            placeholderIntl={messages.editFormMaxAgeLabel}
            size="xs"
            alignValue="center"
          />
        </Col>
        <Col xs={2}>
          <Icon
            name="trash-alt"
            source="fa"
            color="green"
            value={index}
            onClick={onDelete}
            disabled={submitting}
            button
            wide
          />
        </Col>
      </Row>
    );
  }
}

ManagePriceCategoriesFormField.propTypes = propTypes;
ManagePriceCategoriesFormField.defaultProps = defaultProps;

export default ManagePriceCategoriesFormField;
