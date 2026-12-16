import PropTypes from 'prop-types';
import React from 'react';

import loadGoogleSdk from 'utils/loadGoogleSdk';
import LoginButton from './LoginButton';

class GoogleLogin extends React.Component {
  constructor(props) {
    super(props);
    this.signIn = this.signIn.bind(this);
    this.state = {
      disabled: true,
    };
  }

  componentDidMount() {
    const {
      clientId,
      scope,
      cookiePolicy,
      loginHint,
      hostedDomain,
      autoLoad,
    } = this.props;
    loadGoogleSdk(() => {
      const params = {
        client_id: clientId,
        cookiepolicy: cookiePolicy,
        login_hint: loginHint,
        hosted_domain: hostedDomain,
        scope,
      };
      window.gapi.load('auth2', () => {
        this.setState({
          disabled: false,
        });
        if (!window.gapi.auth2.getAuthInstance()) {
          window.gapi.auth2.init(params);
        }
        if (autoLoad) {
          this.signIn();
        }
      });
    });
  }

  signIn() {
    if (!this.state.disabled) {
      const auth2 = window.gapi.auth2.getAuthInstance();
      const {
        offline,
        redirectUri,
        onSuccess,
        onFailure,
        approvalPrompt,
        prompt,
      } = this.props;
      const options = {
        redirect_uri: redirectUri,
        approval_prompt: approvalPrompt,
        prompt,
      };
      if (offline) {
        auth2
          .grantOfflineAccess(options)
          .then(res => onSuccess(res), err => onFailure(err));
      } else {
        auth2.signIn(options).then(
          res => {
            const basicProfile = res.getBasicProfile();
            const authResponse = res.getAuthResponse();
            const resp = {
              tokenId: authResponse.id_token,
              accessToken: authResponse.access_token,
              profile: {
                googleId: basicProfile.getId(),
                email: basicProfile.getEmail(),
                name: basicProfile.getName(),
                givenName: basicProfile.getGivenName(),
                familyName: basicProfile.getFamilyName(),
              },
            };
            onSuccess(resp);
          },
          err => onFailure(err),
        );
      }
    }
  }

  render() {
    const simpleTitle = this.props.simpleTitle || this.props.centered;

    return (
      <LoginButton
        provider="google"
        onClick={this.signIn}
        simpleTitle={simpleTitle}
        centered={this.props.centered}
      />
    );
  }
}

GoogleLogin.propTypes = {
  onSuccess: PropTypes.func.isRequired,
  onFailure: PropTypes.func.isRequired,
  clientId: PropTypes.string.isRequired,
  offline: PropTypes.bool,
  scope: PropTypes.string,
  redirectUri: PropTypes.string,
  cookiePolicy: PropTypes.string,
  loginHint: PropTypes.string,
  hostedDomain: PropTypes.string,
  approvalPrompt: PropTypes.string,
  prompt: PropTypes.string,
  autoLoad: PropTypes.bool,
  simpleTitle: PropTypes.bool,
  centered: PropTypes.bool,
};

GoogleLogin.defaultProps = {
  scope: 'profile email',
  redirectUri: 'postmessage',
  prompt: '',
  cookiePolicy: 'single_host_origin',
  offline: false,
  simpleTitle: false,
  centered: false,
};

export default GoogleLogin;
