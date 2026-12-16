/**
 * SocialButtons
 */

import React from 'react';
import PropTypes from 'prop-types';
import { FormattedMessage } from 'react-intl';
import cx from 'classnames';

import EvtConfig from 'core/evt-config';
import { Row, Col } from 'components/Grid';
import { FacebookLogin, GoogleLogin } from 'components/SocialButton';
import messages from './messages';
import './styles.scss';

class SocialButtons extends React.Component {
  render() {
    const {
      showTitle,
      facebookAppId,
      googleClientId,
      onSuccess,
      onFailure,
      simpleBtnTitle,
      className,
      centeredBtn,
    } = this.props;
    const styleName = cx('social-buttons', {
      'social-buttons--wo-title': !showTitle,
    });

    return (
      <div styleName={styleName} className={className}>
        {showTitle && (
          <div styleName="social-buttons-title">
            <FormattedMessage {...messages.title} />
          </div>
        )}
        <Row>
          <Col xs={6}>
            <FacebookLogin
              appId={facebookAppId}
              onSuccess={resp => {
                onSuccess('facebook', resp);
              }}
              onFailure={resp => {
                onFailure('facebook', resp);
              }}
              simpleTitle={simpleBtnTitle}
              centered={centeredBtn}
            />
          </Col>
          <Col xs={6}>
            <GoogleLogin
              clientId={googleClientId}
              onSuccess={resp => {
                onSuccess('google', resp);
              }}
              onFailure={resp => {
                onFailure('google', resp);
              }}
              simpleTitle={simpleBtnTitle}
              centered={centeredBtn}
            />
          </Col>
        </Row>
      </div>
    );
  }
}

SocialButtons.propTypes = {
  onSuccess: PropTypes.func.isRequired,

  showTitle: PropTypes.bool,
  facebookAppId: PropTypes.string,
  googleClientId: PropTypes.string,
  onFailure: PropTypes.func,
  simpleBtnTitle: PropTypes.bool,
  centeredBtn: PropTypes.bool,
  className: PropTypes.string,
};

SocialButtons.defaultProps = {
  showTitle: true,
  facebookAppId: EvtConfig.facebook.oauthAppId,
  googleClientId: EvtConfig.google.oauthClientId,
  onFailure: () => {},
  simpleBtnTitle: false,
  centeredBtn: false,
  className: null,
};

export default SocialButtons;
