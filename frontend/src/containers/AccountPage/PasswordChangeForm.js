/**
 *
 * PasswordChangeForm
 */

import React from 'react';
import PropTypes from 'prop-types';
import { reduxForm, Field } from 'redux-form';
import { FormattedMessage } from 'react-intl';

import renderInputText from 'components/InputText/render';
import FormControl from 'components/FormControl';
import Form from 'components/Form';
import Button from 'components/Button';
import ModalDialog from 'components/ModalDialog';
import { actionsMessages } from 'commonMessages';
import messages from './messages';
import {
  basePasswdValidations,
  newPasswdValidations,
  confirmPasswdValidations,
} from './validation';
import styles from './styles.scss';

export class PasswordChangeForm extends React.PureComponent {
  render() {
    const {
      handleSubmit,
      onSubmitSuccess,
      onSubmitFail,
      submitting,
    } = this.props;
    return (
      <Form
        onSubmit={handleSubmit}
        onSubmitSuccess={onSubmitSuccess}
        onSubmitFail={onSubmitFail}
      >
        <div styleName="dialog-wrap">
          <ModalDialog
            titleIntl={messages.changePasswordTitle}
            size="wide"
            inOverlay={false}
            smallPaddigns
          >
            <FormControl
              labelIntlMessage={messages.oldPasswordLabel}
              labelFor="oldPasswordInput"
              withStar
            >
              <Field
                id="oldPasswordInput"
                name="oldPassword"
                type="password"
                styleName="input"
                wrapperClassName={styles['input-wrap']}
                component={renderInputText}
                validate={basePasswdValidations}
              />
            </FormControl>

            <FormControl
              labelIntlMessage={messages.newPasswordLabel}
              labelFor="passwordInput"
              withStar
            >
              <Field
                id="passwordInput"
                name="password"
                type="password"
                styleName="input"
                wrapperClassName={styles['input-wrap']}
                autocomplete={false}
                component={renderInputText}
                validate={newPasswdValidations}
              />
            </FormControl>

            <FormControl
              labelIntlMessage={messages.confirmPasswordLabel}
              labelFor="confirmPasswordInput"
              withStar
            >
              <Field
                id="confirmPasswordInput"
                name="confirmPassword"
                type="password"
                styleName="input"
                wrapperClassName={styles['input-wrap']}
                component={renderInputText}
                validate={confirmPasswdValidations}
              />
            </FormControl>
          </ModalDialog>
        </div>

        <Button type="success" onClick={handleSubmit} disabled={submitting}>
          <FormattedMessage {...actionsMessages.saveText} />
        </Button>
      </Form>
    );
  }
}

PasswordChangeForm.propTypes = {
  handleSubmit: PropTypes.func.isRequired,
  onSubmitSuccess: PropTypes.func.isRequired,
  onSubmitFail: PropTypes.func.isRequired,

  submitting: PropTypes.bool,
};
PasswordChangeForm.defaultProps = {
  submitting: false,
};

export default reduxForm({
  form: 'changePassword',
})(PasswordChangeForm);
