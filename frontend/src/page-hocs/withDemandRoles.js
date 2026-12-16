import React from 'react';
import PropTypes from 'prop-types';
import { connect } from 'react-redux';
import _ from 'lodash';

import { UserRoleEnum } from 'core/evt-enums';
import {
  makeSelectIsAuthenticated,
  makeSelectUserRoles,
} from 'services/api/selectors';
import redirect from 'shared/redirect';

const isAuthenticatedSelector = makeSelectIsAuthenticated();
const userRolesSelector = makeSelectUserRoles();

export default ({ roles = [] } = {}) => {
  _.forEach(roles, role => {
    if (!(role instanceof UserRoleEnum)) {
      throw new Error(`${role} is not instanceof UserRoleEnum`);
    }
  });

  return function withDemandRoles(Page) {
    class WrappedComponent extends React.Component {
      static propTypes = {
        isAuthenticated: PropTypes.bool,
        userHasRoles: PropTypes.bool,
        isRedirecting: PropTypes.bool,
        afterLoginUrl: PropTypes.string,
      };

      static defaultProps = {
        isAuthenticated: false,
        userHasRoles: false,
        isRedirecting: false,
        afterLoginUrl: '/',
      };

      static async getInitialProps(context) {
        const { store, pathname: afterLoginUrl = '/' } = context;
        const state = store.getState();
        const userRoles = userRolesSelector(state);
        const isAuthenticated = isAuthenticatedSelector(state);

        if (!isAuthenticated) {
          redirect(`/login?afterLoginUrl=${afterLoginUrl}`, context);
          return { isRedirecting: true, afterLoginUrl };
        }

        const userHasRoles =
          _.isEmpty(roles) ||
          _.every(roles, role => _.includes(userRoles, role.name));
        if (!userHasRoles) {
          redirect('/404', context);
          return { isRedirecting: true };
        }

        let props = {};
        if (typeof Page.getInitialProps === 'function') {
          props = await Page.getInitialProps(context);
        }

        return {
          ...props,
          isAuthenticated,
          userHasRoles,
          afterLoginUrl,
        };
      }

      constructor(props) {
        super(props);

        if (process.browser) {
          if (!props.isAuthenticated && !props.isRedirecting) {
            redirect(`/login?afterLoginUrl=${props.afterLoginUrl}`);
          }
        }
      }

      componentDidUpdate(prevProps) {
        if (prevProps.isAuthenticated && !this.props.isAuthenticated) {
          redirect(`/login?afterLoginUrl=${this.props.afterLoginUrl}`);
        }
      }

      render() {
        const {
          isAuthenticated,
          userHasRoles,
          afterLoginUrl, // eslint-disable-line
          ...props
        } = this.props;

        if (isAuthenticated && userHasRoles) {
          return <Page {...props} />;
        }

        return null;
      }
    }

    return connect(state => {
      const userRoles = userRolesSelector(state);
      return {
        isAuthenticated: isAuthenticatedSelector(state),
        userHasRoles:
          _.isEmpty(roles) ||
          _.every(roles, role => _.includes(userRoles, role.name)),
      };
    })(WrappedComponent);
  };
};
