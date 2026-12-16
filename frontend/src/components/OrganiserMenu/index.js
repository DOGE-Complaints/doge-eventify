/**
 * OrganiserMenu
 */

import React from 'react';
import PropTypes from 'prop-types';
import { Overlay } from 'react-overlays';
import { FormattedMessage } from 'react-intl';
import _ from 'lodash';

import Link from 'containers/Link';
import {
  CreateProfileButton,
  CreateEventButton,
} from 'components/OrganiserWizard';
import messages from './messages';
import './styles.scss';

const propTypes = {
  container: PropTypes.object.isRequired,

  style: PropTypes.object,
  openInNewTab: PropTypes.bool,
  afficheId: PropTypes.number,
};
const defaultProps = {
  style: {},
  openInNewTab: false,
  afficheId: null,
};

function MenuWrapper(props) {
  return <div {..._.pick(props, ['children', 'className', 'style'])} />;
}

class OrganiserMenu extends React.PureComponent {
  constructor(props) {
    super(props);

    this.state = {
      showMenu: false,
    };
  }

  toggleMenu = () => {
    this.setState({ showMenu: !this.state.showMenu });
  };

  hideMenu = () => {
    this.setState({ showMenu: false });
  };

  refMenuButton = button => {
    this.MenuButton = button;
  };

  getMenuButtonElement = () => this.MenuButton;

  renderForNewTab = () => {
    const { afficheId } = this.props;
    const profileLink = afficheId
      ? `/create-profile?affiche=${afficheId}`
      : '/create-profile';

    return (
      <MenuWrapper styleName="organiser-menu">
        <Link
          to="/add-event"
          target="_blank"
          onClick={this.hideMenu}
          styleName="organiser-menu__item"
        >
          <FormattedMessage {...messages.navLinkAddEvent} />
        </Link>

        <Link
          to={profileLink}
          target="_blank"
          onClick={this.hideMenu}
          styleName="organiser-menu__item"
        >
          <FormattedMessage {...messages.navLinkCreateProfile} />
        </Link>

        <Link
          to="/calendar"
          target="_blank"
          onClick={this.hideMenu}
          styleName="organiser-menu__item"
        >
          <FormattedMessage {...messages.interactiveCalendar} />
        </Link>
      </MenuWrapper>
    );
  };

  render() {
    const { container, openInNewTab, style } = this.props;

    return (
      <div>
        <button
          type="button"
          styleName="nav-link"
          style={style}
          onClick={this.toggleMenu}
          ref={this.refMenuButton}
        >
          <FormattedMessage {...messages.forActivityProviders} />
          <div styleName="nav-link-arrow" />
        </button>
        <Overlay
          show={this.state.showMenu}
          onHide={this.hideMenu}
          container={container}
          target={this.getMenuButtonElement}
          placement="bottom"
          rootClose
          shouldUpdatePosition
        >
          {openInNewTab ? (
            this.renderForNewTab()
          ) : (
            <MenuWrapper styleName="organiser-menu">
              <CreateEventButton
                onClick={this.hideMenu}
                styleName="organiser-menu__item"
                role="link"
              >
                <FormattedMessage {...messages.navLinkAddEvent} />
              </CreateEventButton>

              <CreateProfileButton
                onClick={this.hideMenu}
                styleName="organiser-menu__item"
              >
                <FormattedMessage {...messages.navLinkCreateProfile} />
              </CreateProfileButton>

              <Link
                to="/calendar"
                onClick={this.hideMenu}
                styleName="organiser-menu__item"
              >
                <FormattedMessage {...messages.interactiveCalendar} />
              </Link>
            </MenuWrapper>
          )}
        </Overlay>
      </div>
    );
  }
}

OrganiserMenu.propTypes = propTypes;
OrganiserMenu.defaultProps = defaultProps;

export default OrganiserMenu;
