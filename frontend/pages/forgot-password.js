import React from 'react';

import { page } from 'page-hocs';
import AuthPage from 'containers/AuthUI';

class ForgotPasswordPage extends React.PureComponent {
  static getInitialProps({ query }) {
    return {
      authFormProps: {
        resetPasswordEmail: query.resetPasswordEmail,
        resetPasswordToken: query.resetPasswordToken,
      },
    };
  }

  render() {
    const { authFormProps } = this.props;
    return (
      <AuthPage initialTab="forgotPassword" authFormProps={authFormProps} />
    );
  }
}

export default page()(ForgotPasswordPage);
