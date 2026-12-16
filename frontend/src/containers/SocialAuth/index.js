/**
 *
 * SocialAuth
 */

import PropTypes from 'prop-types';

import React from 'react';
import { connect } from 'react-redux';
import { geolocated, geoPropTypes } from 'react-geolocated';

import SocialButtons from 'components/SocialButtons';
import { oauthLogin } from 'services/api/actions';

export class SocialAuth extends React.PureComponent {
  handleSuccess = (provider, data) => {
    let signUpGeo;
    if (this.props.coords) {
      signUpGeo = `(${this.props.coords.latitude},${
        this.props.coords.longitude
      })`;
    }

    this.props
      .oauthLogin(provider, { ...data, signUpGeo })
      .then(({ payload, error }) => {
        if (!error) {
          this.props.onLogin(payload);
        }
      });
  };

  render() {
    return (
      <SocialButtons
        onSuccess={this.handleSuccess}
        onFailure={err => {
          console.log(err);
        }}
        simpleBtnTitle
        centeredBtn
      />
    );
  }
}

SocialAuth.propTypes = {
  ...geoPropTypes,
  oauthLogin: PropTypes.func.isRequired,
  onLogin: PropTypes.func.isRequired,
};

const mapStateToProps = () => ({});

function mapDispatchToProps(dispatch) {
  return {
    oauthLogin: (provider, data) =>
      dispatch(
        oauthLogin({
          provider,
          access_token: data.accessToken,
          signUpGeo: data.signUpGeo,
        }),
      ),
  };
}

export default connect(mapStateToProps, mapDispatchToProps)(
  geolocated()(SocialAuth),
);
