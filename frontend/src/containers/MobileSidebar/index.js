/**
 *
 * MobileSidebar
 */

import PropTypes from 'prop-types';

import React from 'react';
import { connect } from 'react-redux';
import { createStructuredSelector } from 'reselect';
import _ from 'lodash';

import { MobileScreen } from 'core/responsive';
import MobileNav from 'components/MobileNav';
import MobileMenu from 'components/MobileMenu';
import { openModal } from 'containers/UserLanguagesSelectContainer/actions';
import {
  makeSelectIsAuthenticated,
  makeSelectUserOrganisers,
} from 'services/api/selectors';
import { logout as logoutAction } from 'services/api/actions';
import makeSelectMobileSidebarOpen from './selectors';
import { closeMobileSidebar } from './actions';

const HEADER_HEIGHT = 62;
const ZINDEX_BASE = 3000;

const propTypes = {
  open: PropTypes.bool.isRequired,
  onHide: PropTypes.func.isRequired,
  children: PropTypes.node,
  isAuthenticated: PropTypes.bool,
  userOrganisers: PropTypes.arrayOf(PropTypes.object),
  openLanguagesModal: PropTypes.func.isRequired,
  openSignUpModal: PropTypes.func.isRequired,
  openLoginModal: PropTypes.func.isRequired,
  logout: PropTypes.func.isRequired,
  location: PropTypes.object.isRequired,
};

const defaultProps = {
  children: null,
  isAuthenticated: false,
  userOrganisers: null,
};

export class MobileSidebar extends React.PureComponent {
  getStyles() {
    return {
      sidebar: {
        zIndex: ZINDEX_BASE + 2,
        width: '100%',
        backgroundColor: '#fff',
        top: HEADER_HEIGHT,
      },
      content: {
        overflow: this.props.open ? 'hidden' : 'auto',
      },
      overlay: {
        zIndex: ZINDEX_BASE + 1,
        top: HEADER_HEIGHT,
      },
      dragHandle: {
        zIndex: ZINDEX_BASE + 1,
        top: HEADER_HEIGHT,
      },
    };
  }

  renderContent() {
    const {
      isAuthenticated,
      userOrganisers,
      openLanguagesModal,
      openSignUpModal,
      openLoginModal,
      logout,
      location,
    } = this.props;
    return (
      <MobileNav
        location={location}
        isAuthenticated={isAuthenticated}
        userOrganisers={userOrganisers}
        openSignUpModal={openSignUpModal}
        openLoginModal={openLoginModal}
        openLanguagesModal={openLanguagesModal}
        logout={logout}
      />
    );
  }

  render() {
    return (
      <MobileScreen>
        <MobileMenu show={this.props.open} onHide={this.props.onHide} inScreen>
          {this.renderContent()}
        </MobileMenu>
      </MobileScreen>
    );
  }
}

MobileSidebar.propTypes = propTypes;
MobileSidebar.defaultProps = defaultProps;

const mapStateToProps = createStructuredSelector({
  open: makeSelectMobileSidebarOpen(),
  isAuthenticated: makeSelectIsAuthenticated(),
  userOrganisers: makeSelectUserOrganisers(),
  location: state => _.get(state, ['router', 'location']),
});

function mapDispatchToProps(dispatch) {
  return {
    onHide: () => dispatch(closeMobileSidebar()),
    openLoginModal: () => {}, // TODO: add push
    openSignUpModal: () => {}, // TODO: add push
    openLanguagesModal: () => dispatch(openModal()),
    logout: () => dispatch(logoutAction()),
  };
}

export default connect(mapStateToProps, mapDispatchToProps)(MobileSidebar);
