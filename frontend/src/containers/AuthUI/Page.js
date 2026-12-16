import React from 'react';
import PropTypes from 'prop-types';
import { connect } from 'react-redux';
import { createStructuredSelector } from 'reselect';

import { routerActions } from 'core/router';
import { makeSelectIsMobile } from 'core/responsive';
import { Grid } from 'components/Grid';
import ModalStatic from 'components/ModalStatic';
import Forms from './Forms';
import { tabs } from './constants';

const propTypes = {
  push: PropTypes.func.isRequired,

  authFormProps: PropTypes.object,
  isMobile: PropTypes.bool,
  initialTab: PropTypes.oneOf(tabs),
};

const defaultProps = {
  authFormProps: {},
  isMobile: false,
  initialTab: null,
};

export class AuthPage extends React.PureComponent {
  onCancel = () => {
    this.props.push('/');
  };

  renderForms() {
    const { initialTab, authFormProps } = this.props;
    return (
      <Forms
        {...authFormProps}
        initialTab={initialTab}
        onCancel={this.onCancel}
      />
    );
  }

  renderModal() {
    return (
      <ModalStatic
        size="wide"
        hideModal={this.onCancel}
        dialogStyle={{ maxWidth: 430 }}
      >
        {this.renderForms()}
      </ModalStatic>
    );
  }

  renderInPage() {
    return <Grid>{this.renderForms()}</Grid>;
  }

  render() {
    const { isMobile } = this.props;

    return isMobile ? this.renderInPage() : this.renderModal();
  }
}

AuthPage.propTypes = propTypes;
AuthPage.defaultProps = defaultProps;

const mapStateToProps = createStructuredSelector({
  isMobile: makeSelectIsMobile(),
});

const mapDispatchToProps = dispatch => ({
  push: to => dispatch(routerActions.push(to)),
});

export default connect(mapStateToProps, mapDispatchToProps)(AuthPage);
