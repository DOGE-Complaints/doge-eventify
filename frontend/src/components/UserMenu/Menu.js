/**
 * UserMenu
 */

import React from 'react';
import PropTypes from 'prop-types';
import { FormattedMessage } from 'react-intl';
import { createStructuredSelector } from 'reselect';
import { connect } from 'react-redux';
import _ from 'lodash';

import { actionsMessages, phrases } from 'commonMessages';
import { loadUserOrganisers } from 'services/api/actions';
import {
  makeSelectUserOrganisers,
  makeSelectUserOrganisersLoaded,
} from 'services/api/selectors';
import ComponentLoading from 'core/components/ComponentLoading';
import Link from 'containers/Link';
import Translate from 'containers/Translate';
import { events as modalEvents } from 'containers/ModalProvider';
import OrganisersModalForm from 'containers/OrganiserSelect/ModalForm';
import messages from './messages';
import './styles.scss';

const propTypes = {
  loadOrganisers: PropTypes.func.isRequired,
  logout: PropTypes.func.isRequired,
  onHide: PropTypes.func,
  isSuperAdmin: PropTypes.bool,
  organisersLoaded: PropTypes.bool,
  organisers: PropTypes.array,
};

const defaultProps = {
  onHide: _.noop,
  isSuperAdmin: false,
  organisersLoaded: false,
  organisers: [],
};

class UserMenu extends React.Component {
  componentDidMount() {
    const { organisersLoaded, loadOrganisers } = this.props;
    if (organisersLoaded) return;

    loadOrganisers();
  }

  handleClickItem = () => {
    const { onHide } = this.props;
    if (_.isFunction(onHide)) onHide();
  };

  showOrganisersModalForm = () => {
    const { onHide } = this.props;
    if (_.isFunction(onHide)) onHide();

    modalEvents.showModal({
      component: OrganisersModalForm,
    });
  };

  logoutHandle = () => {
    const { logout, onHide } = this.props;
    logout();
    if (_.isFunction(onHide)) onHide();
  };

  render() {
    const { organisersLoaded, organisers, isSuperAdmin } = this.props;
    const hasOrganisers = _.isArray(organisers) && organisers.length > 0;
    const temporaryDisabled = true;
    return (
      <div styleName="container">
        <div styleName="menu">
          <div styleName="menu__section">
            <div styleName="menu__item">
              <Link
                styleName="menu__item__link"
                to="/account"
                onClick={this.handleClickItem}
              >
                <FormattedMessage {...messages.profileSettings} />
              </Link>
            </div>

            {!temporaryDisabled && (
              <div styleName="menu__item">
                <Link styleName="menu__item__link" to="/notifications">
                  <FormattedMessage {...messages.notifications} />
                </Link>
              </div>
            )}
          </div>

          {!organisersLoaded && (
            <ComponentLoading style={{ paddingBottom: 16 }} />
          )}

          {hasOrganisers && (
            <div styleName="menu__section">
              <div styleName="menu__section__title">
                <FormattedMessage {...messages.organiserAccounts} />
              </div>

              {organisers.map(org => (
                <div styleName="menu__item" key={org.id}>
                  <Link
                    styleName="menu__item__link"
                    to={`/edit-organiser/${org.id}`}
                    onClick={this.handleClickItem}
                  >
                    {org.title ? (
                      <Translate value={org.title} />
                    ) : (
                      `Unnamed organiser ${org.id}`
                    )}
                  </Link>
                  <div styleName="menu">
                    <div styleName="menu__item">
                      <Link
                        styleName="menu__item__link"
                        to={`/my-events/${org.id}`}
                        onClick={this.handleClickItem}
                      >
                        <FormattedMessage {...messages.events} />
                      </Link>
                    </div>

                    {!temporaryDisabled && (
                      <div styleName="menu__item">
                        <Link
                          styleName="menu__item__link"
                          to="organiser-forms"
                          params={{
                            organiserId: org.id,
                          }}
                          onClick={this.handleClickItem}
                        >
                          <FormattedMessage {...messages.forms} />
                        </Link>
                      </div>
                    )}

                    <div styleName="menu__item">
                      <Link
                        styleName="menu__item__link"
                        to={`/my-calendar/${org.id}`}
                        onClick={this.handleClickItem}
                      >
                        <FormattedMessage {...phrases.myCalendar} />
                      </Link>
                    </div>

                    {process.env.SHOW_NOTIFY_LINK && (
                      <div styleName="menu__item">
                        <Link
                          styleName="menu__item__link"
                          to={`/organiser-notifications/${org.id}`}
                          onClick={this.handleClickItem}
                        >
                          <FormattedMessage {...phrases.notifyFollowers} />
                        </Link>
                      </div>
                    )}
                  </div>
                </div>
              ))}

              <button
                type="button"
                onClick={this.showOrganisersModalForm}
                styleName="menu__item__link menu__item__link--green"
              >
                <FormattedMessage {...actionsMessages.manageAccounts} />
              </button>
            </div>
          )}

          {!temporaryDisabled &&
            isSuperAdmin && (
              <div styleName="menu__section">
                <div styleName="menu__section__title">
                  <FormattedMessage {...messages.superAdminAccess} />
                </div>

                <div styleName="menu__item">
                  <Link styleName="menu__item__link" to="/events">
                    <FormattedMessage {...messages.events} />
                  </Link>
                </div>

                <div styleName="menu__item">
                  <Link styleName="menu__item__link" to="/tags">
                    <FormattedMessage {...messages.tags} />
                  </Link>
                </div>

                <div styleName="menu__item">
                  <Link styleName="menu__item__link" to="/organisers">
                    <FormattedMessage {...messages.organisers} />
                  </Link>
                </div>

                <div styleName="menu__item">
                  <Link styleName="menu__item__link" to="/places">
                    <FormattedMessage {...messages.places} />
                  </Link>
                </div>
              </div>
            )}

          <div styleName="menu__section">
            <div styleName="menu__item">
              <button
                type="button"
                styleName="menu__item__link"
                onClick={this.logoutHandle}
              >
                <FormattedMessage {...messages.logout} />
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }
}

UserMenu.propTypes = propTypes;
UserMenu.defaultProps = defaultProps;

const mapStateToProps = createStructuredSelector({
  organisers: makeSelectUserOrganisers(),
  organisersLoaded: makeSelectUserOrganisersLoaded(),
});

export default connect(mapStateToProps, { loadOrganisers: loadUserOrganisers })(
  UserMenu,
);
