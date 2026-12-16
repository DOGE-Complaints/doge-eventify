import PropTypes from 'prop-types';
import React from 'react';
import { FormattedMessage } from 'react-intl';
import { FieldArray, reduxForm } from 'redux-form';

import { actionsMessages } from 'commonMessages';
import { Row, Col } from 'components/Grid';
import Button from 'components/Button';
import Form from 'components/Form';
import FormError from 'components/FormError';
import FormFields from './FormFields';
import { FORM_NAME } from './constants';

const propTypes = {
  handleSubmit: PropTypes.func.isRequired,
  onClose: PropTypes.func.isRequired,

  errorMessage: PropTypes.string,
  submitting: PropTypes.bool,
};

const defaultProps = {
  errorMessage: '',
  submitting: false,
};

class ManagePriceCategoriesForm extends React.PureComponent {
  render() {
    const { handleSubmit, onClose, submitting, errorMessage } = this.props;

    return (
      <Form onSubmit={handleSubmit}>
        {errorMessage && <FormError>{errorMessage}</FormError>}

        <FieldArray
          name="priceCategories"
          component={FormFields}
          submitting={submitting}
        />

        <Row end="xs" style={{ paddingTop: 16 }}>
          <Col xs={6} sm={2}>
            <Button
              type="success"
              onClick={handleSubmit}
              disabled={submitting}
              wide
            >
              <FormattedMessage {...actionsMessages.saveText} />
            </Button>
          </Col>
          <Col xs={6} sm={2}>
            <Button type="info" onClick={onClose} wide>
              <FormattedMessage {...actionsMessages.closeText} />
            </Button>
          </Col>
        </Row>
      </Form>
    );
  }
}

ManagePriceCategoriesForm.propTypes = propTypes;
ManagePriceCategoriesForm.defaultProps = defaultProps;

export default reduxForm({
  form: FORM_NAME,
  keepDirtyOnReinitialize: true,
  destroyOnUnmount: true,
  enableReinitialize: true,
})(ManagePriceCategoriesForm);
