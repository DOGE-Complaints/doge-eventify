import React from 'react';

import { page } from 'page-hocs';
import AuthPage from 'containers/AuthUI';

class ForgotPasswordPage extends React.PureComponent {
  static getInitialProps({ query }) {
    return {
      authFormProps: {
        signupEmail: query.signupEmail,
        signupCode: query.signupCode,
      },
    };
  }

  render() {
    const { authFormProps } = this.props;
    return <AuthPage initialTab="signup" authFormProps={authFormProps} />;
  }
}

export default page()(ForgotPasswordPage);
