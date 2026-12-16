/**
 *
 * HeaderContainer
 */

import { createSelector } from 'reselect';
import { connect } from 'react-redux';
import _ from 'lodash';

import {
  makeSelectIsAuthenticated,
  makeSelectUserRoles,
} from 'services/api/selectors';
import { logout } from 'services/api/actions';
import Header from 'components/Header';
import { toggleMobileSidebar } from 'containers/MobileSidebar/actions';
import { showAuthModal } from 'containers/AuthUI';
import { makeSelectMobileSidebarOpen } from 'containers/MobileSidebar/selectors';
import { UserRoleEnum } from 'core/evt-enums';

const isAdminSelector = createSelector(makeSelectUserRoles(), (roles = []) =>
  roles.includes(UserRoleEnum.ADMIN.name),
);

function mapStateToProps(state) {
  return {
    isAuthenticated: makeSelectIsAuthenticated()(state),
    isHidden: _.get(state, 'router.location.pathname') === '/demo-profiles',
    isAdmin: isAdminSelector(state),
    mobileSidebarOpen: makeSelectMobileSidebarOpen()(state),
  };
}

function mapDispatchToProps(dispatch) {
  return {
    logout: () => dispatch(logout()),
    showAuthModal: () => dispatch(showAuthModal()),
    toggleMobileSidebar: () => dispatch(toggleMobileSidebar()),
  };
}

export default connect(mapStateToProps, mapDispatchToProps)(Header);
