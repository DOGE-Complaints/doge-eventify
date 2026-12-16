/**
 * MailNotifyForm
 */

import PropTypes from 'prop-types';
import React from 'react';
import { reduxForm, Field } from 'redux-form';
import { FormattedMessage } from 'react-intl';

import { actionsMessages } from 'commonMessages';
import renderTextarea from 'components/Textarea/render';
import Form from 'components/Form';
import FormControl from 'components/FormControl';
import Button from 'components/Button';
import messages from './messages';
import './styles.scss';

const propTypes = {
  handleSubmit: PropTypes.func.isRequired,

  submitting: PropTypes.bool,
  disabled: PropTypes.bool,
};

const defaultProps = {
  submitting: false,
  disabled: false,
};

class MailNotifyForm extends React.PureComponent {
  render() {
    const { handleSubmit, submitting, disabled } = this.props;
    const disableControls = submitting || disabled;

    return (
      <Form onSubmit={handleSubmit}>
        <FormControl labelIntlMessage={messages.sendMessageToFollowers}>
          <Field
            name="message"
            placeholderIntl={messages.textInputPlaceholder}
            minRows={6}
            component={renderTextarea}
            disabled={disableControls}
          />
        </FormControl>

        <div styleName="bottom-row">
          <Button
            type="success"
            onClick={handleSubmit}
            styleName="button"
            disabled={disableControls}
          >
            <FormattedMessage {...actionsMessages.sendText} />
          </Button>

          {disabled && (
            <div styleName="frozen-label">
              <FormattedMessage {...messages.frozenFunctionality} />
            </div>
          )}
        </div>
      </Form>
    );
  }
}

MailNotifyForm.propTypes = propTypes;
MailNotifyForm.defaultProps = defaultProps;

export default reduxForm({
  form: 'mailNotifyForm',
})(MailNotifyForm);
