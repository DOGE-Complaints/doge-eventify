import PropTypes from 'prop-types';
import React from 'react';
import { Field, reduxForm } from 'redux-form';
import { FormattedMessage, injectIntl, intlShape } from 'react-intl';
import _ from 'lodash';

import { getTranslateKey } from 'containers/Translate';
import Icon from 'components/Icon';
import { Row, Col } from 'components/Grid';
import FormControl from 'components/FormControl';
import Form from 'components/Form';
import Button from 'components/Button';
import renderInputText from 'components/InputText/render';
import FormError from 'components/FormError';
import { required } from 'utils/validator';
import { actionsMessages } from 'commonMessages';
import messages from './messages';

class ManageOrganisersForm extends React.Component {
  onDelete = e => {
    const id = e.target.value || e.currentTarget.value;
    this.props.deleteOrganiser(id);
  };

  updateOrganiser({ id, title }) {
    this.props.updateOrganiser(id, { title });
  }

  renderOrganisers() {
    const { organisers, locale, userLanguages } = this.props;

    return organisers.map(entity => {
      const titleExist = _.isObject(entity.title) && !_.isEmpty(entity.title);
      const activeLocale = titleExist
        ? getTranslateKey(entity.title, [locale, ...userLanguages])
        : locale;

      return (
        <Row key={entity.id} style={{ marginTop: 8 }} middle="xs">
          <Col xs={10}>
            <Field
              name={`${entity.id}.title.${activeLocale}`}
              type="text"
              component={renderInputText}
              validate={required}
              defaultValue={entity.title}
              onBlur={(e, newValue) => {
                if (newValue && newValue !== entity.title) {
                  this.updateOrganiser({
                    ...entity,
                    title: { [activeLocale]: newValue },
                  });
                }
              }}
              placeholder={`Unnamed organiser ${entity.id}`}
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
    const {
      handleSubmit,
      organisers,
      submitting,
      errorMessage,
      locale,
    } = this.props;
    const { formatMessage } = this.props.intl;
    return (
      <Form onSubmit={handleSubmit}>
        {errorMessage && <FormError>{errorMessage}</FormError>}

        <FormControl
          labelIntlMessage={messages.formNameFieldLabel}
          labelFor="newOrganiser"
        >
          <Row>
            <Col xs={10}>
              <Field
                name={`title.${locale}`}
                placeholder={formatMessage(
                  messages.newOrganiserFieldPlaceholder,
                )}
                type="text"
                component={renderInputText}
                validate={required}
              />
            </Col>
            <Col xs={2}>
              <Button
                type="success"
                onClick={handleSubmit}
                disabled={submitting}
                wide
              >
                <FormattedMessage {...actionsMessages.create} />
              </Button>
            </Col>
          </Row>
        </FormControl>

        {organisers && this.renderOrganisers()}
      </Form>
    );
  }
}

ManageOrganisersForm.propTypes = {
  intl: intlShape.isRequired,
  handleSubmit: PropTypes.func.isRequired,
  organisers: PropTypes.array.isRequired,
  updateOrganiser: PropTypes.func.isRequired,
  deleteOrganiser: PropTypes.func.isRequired,
  userLanguages: PropTypes.arrayOf(PropTypes.string).isRequired,
  errorMessage: PropTypes.string,
  locale: PropTypes.string,
  submitting: PropTypes.bool,
};

ManageOrganisersForm.defaultProps = {
  locale: 'en',
  errorMessage: '',
  submitting: false,
};

export default reduxForm({
  form: 'manageOrganisersForm',
})(injectIntl(ManageOrganisersForm));
