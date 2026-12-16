/**
 *
 * SignUp
 */

import React from 'react';
import PropTypes from 'prop-types';
import _ from 'lodash';

import SocialAuth from 'containers/SocialAuth';

import FirstStep from './FirstStep';
import SecondStep from './SecondStep';

const propTypes = {
  onSignup: PropTypes.func.isRequired,
  onCancel: PropTypes.func.isRequired,

  email: PropTypes.string,
  confirmationCode: PropTypes.string,
};
const defaultProps = {
  email: null,
  confirmationCode: null,
};

export class SignUpFormContainer extends React.Component {
  constructor(props) {
    super(props);

    this.state = {
      step: props.confirmationCode ? 2 : 1,
    };
  }

  nextStep = () => {
    this.setState({
      step: _.clamp(this.state.step + 1, 1, 2),
    });
  };

  previousStep = () => {
    this.setState({
      step: _.clamp(this.state.step - 1, 1, 2),
    });
  };

  renderSocialAuth = () => {
    return <SocialAuth onLogin={this.props.onSignup} />;
  };

  render() {
    const { onCancel, onSignup, email, confirmationCode } = this.props;
    const { step } = this.state;

    return (
      <div>
        {step === 1 && (
          <FirstStep
            nextStep={this.nextStep}
            onCancel={onCancel}
            renderSocialAuth={this.renderSocialAuth}
            initialValues={{ email }}
          />
        )}

        {step === 2 && (
          <SecondStep
            previousStep={this.previousStep}
            onCancel={onCancel}
            onSignup={onSignup}
            initialValues={{
              email,
              confirmationCode,
            }}
          />
        )}
      </div>
    );
  }
}

SignUpFormContainer.propTypes = propTypes;
SignUpFormContainer.defaultProps = defaultProps;

export default SignUpFormContainer;
