import React from 'react';
import PropTypes from 'prop-types';
import { FormattedMessage, FormattedHTMLMessage } from 'react-intl';
import { Field } from 'redux-form';
import { connect } from 'react-redux';
import { compose, withProps } from 'recompose';
import _ from 'lodash';

import { actionsMessages, phrases } from 'commonMessages';
import {
  oauthLogin as oauthLoginAction,
  localSignUp as localSignUpAction,
} from 'services/api/actions';
import Form from 'components/Form';
import InputText from 'components/InputText/render';
import Button from 'components/Button';
import SocialButtons from 'components/SocialButtons';
import { email as emailValidation } from 'utils/validator';
import { formView } from '../messages';
import '../styles.scss';
import formHoc from './formHoc';

function SignUpForm({ handleSubmit, onOAuthSignIn, ...rest }) {
  return (
    <Form onSubmit={handleSubmit} onKeyPressEnter={handleSubmit}>
      <p>
        <FormattedMessage {...formView.emailFieldCaption} />
      </p>

      <Field
        name="email"
        type="email"
        placeholderIntl={phrases.yourEmail}
        component={InputText}
        validate={emailValidation}
      />

      <div styleName="form-buttons">
        <div styleName="form-buttons__col">
          <Button type="success" onClick={handleSubmit} wide>
            <FormattedMessage {...actionsMessages.continueWithEmail} />
          </Button>
        </div>

        <div styleName="form-buttons__oauth">
          <span styleName="form-buttons__oauth__caption">
            <FormattedHTMLMessage {...phrases.orLoginUsing} />
          </span>

          <SocialButtons
            styleName="form-buttons__oauth__controls"
            onSuccess={(provider, data) => onOAuthSignIn(provider, data, rest)}
            showTitle={false}
            simpleBtnTitle
          />
        </div>
      </div>
    </Form>
  );
}

SignUpForm.propTypes = {
  handleSubmit: PropTypes.func.isRequired,
  onOAuthSignIn: PropTypes.func.isRequired,
};

export default compose(
  connect(null, {
    oauthLogin: oauthLoginAction,
    localSignUp: localSignUpAction,
  }),
  withProps({
    onSubmit: ({ email }, dispatch, form) => {
      form.startPending();
      return dispatch(localSignUpAction({ email }));
    },
    onOAuthSignIn: (provider, oauthData, form) => {
      form.startPending();

      return form
        .oauthLogin({ provider, access_token: oauthData.accessToken })
        .then(({ payload, error }) => {
          if (error) {
            const data = { payload, error };
            return _.isFunction(form.onSubmitError)
              ? form.onSubmitError(data)
              : data;
          }

          return form.onComplete({ payload, form });
        });
    },
  }),
  formHoc,
)(SignUpForm);
