/**
 * Header
 */

import PropTypes from 'prop-types';

import React from 'react';
import { FormattedMessage } from 'react-intl';
import cx from 'classnames';

import { MediaQuery } from 'core/responsive';
import { words } from 'commonMessages';
import { eventsPath } from 'routesPaths';
import Link from 'containers/Link';
import OrganiserMenu from 'components/OrganiserMenu';
import Logo from 'components/Logo';
import Hamburger from 'components/Hamburger';
import EventsViewMapListSwitcher from 'components/EventsViewMapListSwitcher';
import { UserMenuOverlay } from 'components/UserMenu';
import { Grid, Row, Col } from 'components/Grid';
import LocaleToggle from 'containers/LocaleToggle';
import messages from './messages';
import './styles.scss';

const propTypes = {
  isAuthenticated: PropTypes.bool,
  logout: PropTypes.func.isRequired,
  toggleMobileSidebar: PropTypes.func.isRequired,
  showAuthModal: PropTypes.func.isRequired,

  isSuperAdmin: PropTypes.bool,
  isHidden: PropTypes.bool,
  mobileSidebarOpen: PropTypes.bool,
};

const defaultProps = {
  isAuthenticated: false,
  isSuperAdmin: false,
  isHidden: false,
  mobileFilterOpen: false,
  mobileMapOpen: false,
  mobileSidebarOpen: false,
  filterOptionsCount: 0,
};

class Header extends React.PureComponent {
  constructor(props) {
    super(props);

    this.state = {
      showUserMenu: false,
    };
  }

  toggleUserMenu = () => {
    this.setState({ showUserMenu: !this.state.showUserMenu });
  };

  hideUserMenu = () => {
    this.setState({ showUserMenu: false });
  };

  refProfileIcon = icon => {
    this.profileIcon = icon;
  };

  renderNavigation() {
    const { isAuthenticated, showAuthModal } = this.props;

    return (
      <Row end="xs">
        <Link to={eventsPath} styleName="nav-link">
          <FormattedMessage {...messages.navLinkEvents} />
        </Link>

        <Link to="/organisers" styleName="nav-link">
          <FormattedMessage {...words.organisers} />
        </Link>

        <OrganiserMenu container={this} style={{ marginLeft: '30px' }} />

        {!isAuthenticated && (
          <button type="button" styleName="nav-link" onClick={showAuthModal}>
            <FormattedMessage {...messages.navLinkLogIn} />
          </button>
        )}
      </Row>
    );
  }

  renderEventsViewMapListSwitcher = () => (
    <MediaQuery
      maxWidth={767}
      styleName="events-view-switcher"
      component={Col}
      xs={7}
    >
      <EventsViewMapListSwitcher />
    </MediaQuery>
  );

  render() {
    const {
      isAuthenticated,
      toggleMobileSidebar,
      isSuperAdmin,
      logout,
      mobileSidebarOpen,
      isHidden,
      showViewModeToggler,
    } = this.props;
    const styleName = cx('header', {
      'header--fixed': mobileSidebarOpen,
      'header--hidden': isHidden,
    });

    return (
      <div styleName={styleName}>
        <Grid wide>
          <Row middle="xs" styleName="row">
            <MediaQuery maxWidth={767} component={Col} xs={1}>
              <Hamburger
                styleName="hamburger"
                onClick={toggleMobileSidebar}
                active={mobileSidebarOpen}
              />
            </MediaQuery>

            <Col styleName="logo-col" xs={10} sm={3}>
              <Logo />
            </Col>

            <MediaQuery minWidth={768} component={Col} xs>
              {this.renderNavigation()}
            </MediaQuery>

            <MediaQuery minWidth={768} component={Col} styleName="language" xs>
              <LocaleToggle />
            </MediaQuery>

            {isAuthenticated && (
              <MediaQuery minWidth={768} component={Col} styleName="profile" xs>
                <button
                  type="button"
                  styleName="profile-button"
                  onClick={this.toggleUserMenu}
                  ref={this.refProfileIcon}
                >
                  <svg
                    width="24px"
                    height="24px"
                    viewBox="0 0 24 24"
                    version="1.1"
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    <g>
                      <circle fill="#169688" cx="12" cy="12" r="12" />
                      <circle fill="#FFFFFF" cx="12" cy="9" r="5" />
                    </g>
                    <path
                      d="M19.5444127,20.332281 C17.4832482,22.0006463 14.8583299,23 12,23 C9.14167012,23 6.51675181,22.0006463 4.45558725,20.332281 C5.55411475,17.225651 8.51714305,15 12,15 C15.482857,15 18.4458853,17.225651 19.5444127,20.332281 Z"
                      fill="#FFFFFF"
                    />
                  </svg>
                </button>
                <UserMenuOverlay
                  show={this.state.showUserMenu}
                  onHide={this.hideUserMenu}
                  target={() => this.profileIcon}
                  container={this}
                  isSuperAdmin={isSuperAdmin}
                  logout={logout}
                />
              </MediaQuery>
            )}

            {showViewModeToggler && this.renderEventsViewMapListSwitcher()}
          </Row>
        </Grid>
      </div>
    );
  }
}

Header.propTypes = propTypes;
Header.defaultProps = defaultProps;

export default Header;
