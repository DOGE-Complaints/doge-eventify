import PropTypes from 'prop-types';
import React from 'react';
import { Field, reduxForm } from 'redux-form';
import { FormattedMessage, injectIntl, intlShape } from 'react-intl';
import isURL from 'validator/lib/isURL';

import Icon from 'components/Icon';
import { Row, Col } from 'components/Grid';
import FormControl from 'components/FormControl';
import Form from 'components/Form';
import Button from 'components/Button';
import renderInputText from 'components/InputText/render';
import FormError from 'components/FormError';
import { url } from 'utils/validator';
import { actionsMessages } from 'commonMessages';
import messages from './messages';

class ManageUrlsForm extends React.Component {
  onDelete = e => {
    const id = e.target.value || e.currentTarget.value;
    this.props.deleteUrl(id);
  };

  updateUrl(entity) {
    this.props.updateUrl(entity.id, entity);
  }

  renderUrls() {
    const { urls } = this.props;
    return Object.keys(urls).map(key => {
      const entity = urls[key];
      return (
        <Row key={entity.id} style={{ marginTop: 8 }} middle="xs">
          <Col xs={10}>
            <Field
              name={`${entity.id}.url`}
              type="text"
              component={renderInputText}
              validate={url}
              defaultValue={entity.url}
              onBlur={(e, newValue) => {
                if (newValue !== entity.url && isURL(newValue)) {
                  const newUrl = entity.set('url', newValue);
                  this.updateUrl(newUrl);
                }
              }}
            />
          </Col>
          <Col xs={2}>
            <Icon
              name="trash-alt"
              source="fa"
              color="green"
              value={entity.id}
              onClick={this.onDelete}
              button
              wide
            />
          </Col>
        </Row>
      );
    });
  }

  render() {
    const { handleSubmit, urls, submitting, errorMessage } = this.props;
    const { formatMessage } = this.props.intl;
    return (
      <Form onSubmit={handleSubmit}>
        {errorMessage && <FormError>{errorMessage}</FormError>}

        <FormControl
          labelIntlMessage={messages.editFormNameLabel}
          labelFor="newUrl"
        >
          <Row>
            <Col xs={10}>
              <Field
                name="url"
                placeholder={formatMessage(messages.editFormNamePlaceholder)}
                type="text"
                component={renderInputText}
                validate={url}
              />
            </Col>
            <Col xs={2}>
              <Button
                type="success"
                onClick={handleSubmit}
                disabled={submitting}
                wide
              >
                <FormattedMessage {...actionsMessages.addText} />
              </Button>
            </Col>
          </Row>
        </FormControl>

        {urls && this.renderUrls()}
      </Form>
    );
  }
}

ManageUrlsForm.propTypes = {
  intl: intlShape.isRequired,
  handleSubmit: PropTypes.func.isRequired,
  urls: PropTypes.object.isRequired,
  updateUrl: PropTypes.func.isRequired,
  deleteUrl: PropTypes.func.isRequired,
  errorMessage: PropTypes.string,
  submitting: PropTypes.bool,
};

ManageUrlsForm.defaultProps = {
  errorMessage: '',
  submitting: false,
};

export default reduxForm({
  form: 'ManageUrlsForm',
})(injectIntl(ManageUrlsForm));
