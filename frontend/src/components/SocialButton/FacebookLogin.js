import PropTypes from 'prop-types';
import React from 'react';

import { eventsPath } from 'routesPaths';
import EvtConfig from 'core/evt-config';
import loadFacebookSdk from 'utils/loadFacebookSdk';
import objectToQueryString from 'utils/objectToQueryString';
import LoginButton from './LoginButton';

class FacebookLogin extends React.Component {
  constructor(props) {
    super(props);
    this.onClick = this.onClick.bind(this);
    this.responseApi = this.responseApi.bind(this);
    this.checkLoginState = this.checkLoginState.bind(this);
    this.checkLoginAfterRefresh = this.checkLoginAfterRefresh.bind(this);
    this.state = {
      isSdkLoaded: false,
      isProcessing: false,
    };
  }

  componentDidMount() {
    if (document.getElementById('facebook-jssdk')) {
      this.sdkLoaded();
      return;
    }
    this.setFbAsyncInit();
    loadFacebookSdk(this.props.language);
    let fbRoot = document.getElementById('fb-root');
    if (!fbRoot) {
      fbRoot = document.createElement('div');
      fbRoot.id = 'fb-root';
      document.body.appendChild(fbRoot);
    }
  }

  onClick() {
    if (
      !this.state.isSdkLoaded ||
      this.state.isProcessing ||
      this.props.isDisabled
    ) {
      return;
    }
    this.setState({ isProcessing: true });
    const { scope, reAuthenticate, redirectUri } = this.props;
    const appId = this.props.appId || EvtConfig.facebook.oauthAppId;
    const disableMobileRedirect = true; // hotfix

    let isMobile = false;

    try {
      isMobile =
        (window.navigator && window.navigator.standalone) ||
        navigator.userAgent.match('CriOS') ||
        navigator.userAgent.match(/mobile/i);
    } catch (ex) {
      // continue regardless of error
    }

    const params = {
      client_id: appId,
      redirect_uri: redirectUri,
      state: 'facebookdirect',
      scope,
    };

    if (reAuthenticate) {
      params.auth_type = 'reauthenticate';
    }

    if (isMobile && !disableMobileRedirect) {
      window.location.href = `//www.facebook.com/dialog/oauth?${objectToQueryString(
        params,
      )}`;
    } else {
      window.FB.login(this.checkLoginState, {
        scope,
        auth_type: params.auth_type,
      });
    }
  }

  setFbAsyncInit() {
    const { xfbml, cookie, version, autoLoad } = this.props;
    const appId = this.props.appId || EvtConfig.facebook.oauthAppId;

    window.fbAsyncInit = () => {
      window.FB.init({
        version: `v${version}`,
        appId,
        xfbml,
        cookie,
      });
      this.setState({ isSdkLoaded: true });
      if (autoLoad || window.location.search.includes('facebookdirect')) {
        window.FB.getLoginStatus(this.checkLoginAfterRefresh);
      }
    };
  }

  sdkLoaded() {
    this.setState({ isSdkLoaded: true });
  }

  responseApi(authResponse) {
    window.FB.api('/me', { fields: this.props.fields }, me => {
      Object.assign(me, authResponse);
      this.props.onSuccess(me);
    });
  }

  checkLoginState(response) {
    this.setState({ isProcessing: false });
    if (response.authResponse) {
      this.responseApi(response.authResponse);
    } else {
      this.props.onFailure({ status: response.status });
    }
  }

  checkLoginAfterRefresh(response) {
    if (response.status === 'unknown') {
      window.FB.login(
        loginResponse => this.checkLoginState(loginResponse),
        true,
      );
    } else {
      this.checkLoginState(response);
    }
  }

  render() {
    const simpleTitle = this.props.simpleTitle || this.props.centered;

    return (
      <LoginButton
        provider="facebook"
        onClick={this.onClick}
        simpleTitle={simpleTitle}
        centered={this.props.centered}
      />
    );
  }
}

FacebookLogin.propTypes = {
  appId: PropTypes.string.isRequired,
  onSuccess: PropTypes.func.isRequired,
  onFailure: PropTypes.func.isRequired,
  isDisabled: PropTypes.bool,
  xfbml: PropTypes.bool,
  cookie: PropTypes.bool,
  reAuthenticate: PropTypes.bool,
  scope: PropTypes.string,
  redirectUri: PropTypes.string,
  autoLoad: PropTypes.bool,
  disableMobileRedirect: PropTypes.bool,
  fields: PropTypes.string,
  version: PropTypes.string,
  language: PropTypes.string,
  simpleTitle: PropTypes.bool,
  centered: PropTypes.bool,
};

FacebookLogin.defaultProps = {
  isDisabled: false,
  redirectUri:
    typeof window !== 'undefined' ? window.location.href : eventsPath,
  scope: 'public_profile,email',
  xfbml: false,
  cookie: false,
  reAuthenticate: false,
  fields: 'name',
  cssClass: 'kep-login-facebook',
  version: '2.8',
  language: 'en_US',
  autoLoad: false,
  disableMobileRedirect: true,
  simpleTitle: false,
  centered: false,
};

export default FacebookLogin;
