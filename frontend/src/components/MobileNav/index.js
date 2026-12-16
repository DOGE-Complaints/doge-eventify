/**
 * MobileNav
 */

import PropTypes from 'prop-types';

import React from 'react';
import { FormattedMessage } from 'react-intl';
import _ from 'lodash';

import { phrases, words } from 'commonMessages';
import Translate from 'containers/Translate';
import Link from 'containers/Link';
import { CreateProfileButton } from 'components/OrganiserWizard';
import headerMessages from 'components/Header/messages';
import organiserMenuMessages from 'components/OrganiserMenu/messages';
import userMenuMessages from 'components/UserMenu/messages';
import messages from './messages';
import './styles.scss';

const propTypes = {
  isAuthenticated: PropTypes.bool,
  userOrganisers: PropTypes.arrayOf(PropTypes.object),
  openLanguagesModal: PropTypes.func.isRequired,
  logout: PropTypes.func.isRequired,
  location: PropTypes.oneOfType([PropTypes.string, PropTypes.object]),
};

const defaultProps = {
  isAuthenticated: false,
  userOrganisers: null,
  location: null,
};

class MobileNav extends React.PureComponent {
  render() {
    const { isAuthenticated, userOrganisers, logout, location } = this.props;
    const pathname = _.get(location, 'pathname', '/');
    const hasOrganisers =
      _.isArray(userOrganisers) && userOrganisers.length > 0;
    const signupLocation = `/signup?afterLoginUrl=${pathname}`;
    const loginLocation = `/login?afterLoginUrl=${pathname}`;

    return (
      <div styleName="menu">
        <div styleName="menu__item">
          <a href="/" styleName="link">
            <FormattedMessage {...messages.homeLink} />
          </a>
        </div>

        {isAuthenticated && (
          <div styleName="menu__item">
            <Link to="/account" styleName="link">
              <FormattedMessage {...messages.myAccountLink} />
            </Link>
          </div>
        )}

        <div styleName="menu__item">
          <Link to="/my-languages" styleName="link">
            <FormattedMessage {...messages.myLanguagesLink} />
          </Link>
        </div>

        {hasOrganisers && (
          <div styleName="menu__item">
            <Link to="/add-event" styleName="link">
              <FormattedMessage {...organiserMenuMessages.navLinkAddEvent} />
            </Link>
          </div>
        )}

        <CreateProfileButton styleName="menu__item link">
          <FormattedMessage {...organiserMenuMessages.navLinkCreateProfile} />
        </CreateProfileButton>

        <div styleName="menu__item">
          <Link to="/organisers" styleName="link">
            <FormattedMessage {...words.organisers} />
          </Link>
        </div>

        {!isAuthenticated && (
          <div styleName="menu__item">
            <Link to={signupLocation} styleName="link">
              <FormattedMessage {...headerMessages.navLinkSignUp} />
            </Link>
          </div>
        )}

        {!isAuthenticated && (
          <div styleName="menu__item">
            <Link to={loginLocation} styleName="link">
              <FormattedMessage {...headerMessages.navLinkLogIn} />
            </Link>
          </div>
        )}

        {hasOrganisers && (
          <div styleName="menu__item link">
            <div styleName="menu__section__title">
              <FormattedMessage {...userMenuMessages.organiserAccounts} />
            </div>

            {userOrganisers.map(org => (
              <div styleName="section__menu__item" key={org.id}>
                <Link
                  styleName="menu__item__link"
                  to={`/edit-organiser/${org.id}`}
                >
                  {org.title ? (
                    <Translate value={org.title} />
                  ) : (
                    `Unnamed organiser ${org.id}`
                  )}
                </Link>
                <div styleName="menu">
                  <div styleName="section__menu__item">
                    <Link
                      styleName="menu__item__link"
                      to={`/my-events/${org.id}`}
                    >
                      <FormattedMessage {...userMenuMessages.events} />
                    </Link>
                  </div>

                  {/*<div styleName="section__menu__item">*/}
                    {/*<Link*/}
                      {/*styleName="menu__item__link"*/}
                      {/*to="organiser-forms"*/}
                      {/*params={{*/}
                        {/*organiserId: org.id,*/}
                      {/*}}*/}
                    {/*>*/}
                      {/*<FormattedMessage {...userMenuMessages.forms} />*/}
                    {/*</Link>*/}
                  {/*</div>*/}

                  <div styleName="section__menu__item">
                    <Link
                      styleName="menu__item__link"
                      to={`/my-calendar/${org.id}`}
                    >
                      <FormattedMessage {...phrases.myCalendar} />
                    </Link>
                  </div>

                  {process.env.SHOW_NOTIFY_LINK && (
                    <div styleName="section__menu__item">
                      <Link
                        styleName="menu__item__link"
                        to={`/organiser-notifications/${org.id}`}
                      >
                        <FormattedMessage {...phrases.notifyFollowers} />
                      </Link>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

        {isAuthenticated && (
          <div styleName="menu__item">
            <button type="button" onClick={logout} styleName="link">
              <FormattedMessage {...headerMessages.profileMenuLogout} />
            </button>
          </div>
        )}
      </div>
    );
  }
}

MobileNav.propTypes = propTypes;
MobileNav.defaultProps = defaultProps;

export default MobileNav;
