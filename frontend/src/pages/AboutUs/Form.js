/**
 * AboutUsPageForm
 */

import PropTypes from 'prop-types';

import React from 'react';
import { FormattedMessage, injectIntl, intlShape } from 'react-intl';
import { reduxForm, Field } from 'redux-form';

import Form from 'components/Form';
import Button from 'components/Button';
import renderInputText from 'components/InputText/render';
import renderTextarea from 'components/Textarea/render';
import { email, required } from 'utils/validator';
import { actionsMessages, words } from 'commonMessages';

import './styles.scss';

const propTypes = {
  intl: intlShape.isRequired,
  handleSubmit: PropTypes.func.isRequired,

  submitting: PropTypes.bool,
};

const defaultProps = {
  submitting: false,
};

class AboutUsPageForm extends React.PureComponent {
  render() {
    const { handleSubmit, submitting, intl: { formatMessage } } = this.props;
    return (
      <Form onSubmit={handleSubmit}>
        <div styleName="form-field">
          <Field
            name="from_name"
            type="email"
            placeholder={formatMessage(words.email)}
            validate={email}
            component={renderInputText}
          />
        </div>

        <div styleName="form-field">
          <Field
            name="message_html"
            type="text"
            placeholder={formatMessage(words.message)}
            validate={required}
            component={renderTextarea}
            minRows={12}
          />
        </div>

        <Button
          type="success"
          styleName="form-button"
          onClick={handleSubmit}
          disabled={submitting}
          submit
        >
          <FormattedMessage {...actionsMessages.sendText} />
        </Button>
      </Form>
    );
  }
}

AboutUsPageForm.propTypes = propTypes;
AboutUsPageForm.defaultProps = defaultProps;

export default reduxForm({
  form: 'aboutUsForm',
  initialValues: {
    email: '',
    message: '',
  },
})(injectIntl(AboutUsPageForm));
