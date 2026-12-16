import PropTypes from 'prop-types';
import React from 'react';
import { connect } from 'react-redux';
import { Field } from 'redux-form';
import { FormattedMessage, FormattedHTMLMessage } from 'react-intl';
import { compose, withHandlers } from 'recompose';
import _ from 'lodash';

import { localSignUp } from 'services/api/actions';
import { Row, Col } from 'components/Grid';
import Form from 'components/Form';
import Button from 'components/Button';
import renderInputText from 'components/InputText/render';
import FormError from 'components/FormError';
import FormControl from 'components/FormControl';
import GeolocationHiddenField from 'components/GeolocationHiddenField';

import reduxFormHoc from './reduxFormHoc';
import messages from './messages';
import './styles.scss';

function SignUpFirstStep(props) {
  const {
    handleSubmit,
    onCancel,
    submitting,
    renderSocialAuth,
    errorMessage,
  } = props;

  return (
    <Form onSubmit={handleSubmit}>
      <p>
        <FormattedHTMLMessage {...messages.emailFormTitle} />
      </p>

      {errorMessage && <FormError>{errorMessage}</FormError>}

      <FormControl
        label={<FormattedMessage {...messages.emailLabel} />}
        labelFor="signUpEmail"
      >
        <Field
          id="signUpEmail"
          name="email"
          type="email"
          component={renderInputText}
        />
      </FormControl>

      <p styleName="terms-paragraph">
        <FormattedHTMLMessage
          {...messages.termsAndConditions}
          values={{
            termsLink: '/terms',
            privacyLink: '/privacy',
          }}
        />
      </p>

      <Row>
        <Col xs={6}>
          <Button onClick={onCancel} wide>
            <FormattedMessage {...messages.cancelButton} />
          </Button>
        </Col>

        <Col xs={6}>
          <Button
            type="success"
            onClick={handleSubmit}
            disabled={submitting}
            wide
          >
            <FormattedMessage {...messages.signUpButton} />
          </Button>
        </Col>
      </Row>

      {_.isFunction(renderSocialAuth) && renderSocialAuth()}

      <Field name="signUpGeo" component={GeolocationHiddenField} />
    </Form>
  );
}

SignUpFirstStep.propTypes = {
  handleSubmit: PropTypes.func,
  errorMessage: PropTypes.string,
  submitting: PropTypes.bool,
  onCancel: PropTypes.func,
  renderSocialAuth: PropTypes.func,
};

export default compose(
  connect(null, dispatch => ({
    onSubmit: data =>
      dispatch(localSignUp(data)).then(res => {
        if (res.error) {
          return Promise.reject(new Error(res.payload.code));
        }
        return res;
      }),
  })),

  withHandlers({
    onSubmitSuccess: ({ nextStep }) => () => {
      if (_.isFunction(nextStep)) nextStep();
    },
  }),

  reduxFormHoc,
)(SignUpFirstStep);
