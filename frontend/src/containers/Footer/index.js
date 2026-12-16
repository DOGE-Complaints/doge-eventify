/**
 *
 * Footer
 */

import PropTypes from 'prop-types';

import React from 'react';
import { FormattedMessage } from 'react-intl';
import { connect } from 'react-redux';

import { MediaQuery } from 'core/responsive';
import AddCityFormContainer from 'containers/AddCityFormContainer';
import { actions as modalAction } from 'containers/ModalProvider';
import { actionsMessages, phrases } from 'commonMessages';
import Link from 'containers/Link';
import Icon from 'components/Icon';
import messages from './messages';
import styles from './styles.scss';

export class Footer extends React.PureComponent {
  renderDesktopNav() {
    const { showAddNewCityModal } = this.props;

    return (
      <div styleName="footer__nav">
        <div styleName="footer__nav__item">
          <Link to="/allevents" styleName="footer__nav__item__link">
            <FormattedMessage {...phrases.allEvents} />
          </Link>
          <br />
          <button
            type="button"
            styleName="footer__nav__item__link"
            onClick={showAddNewCityModal}
          >
            <FormattedMessage {...actionsMessages.addNewCity} />
          </button>
          <br />
          <Link to="/demo-profiles" styleName="footer__nav__item__link">
            <FormattedMessage {...messages.demoPages} />
          </Link>
        </div>

        <div styleName="footer__nav__item">
          <a
            href="https://evtlife.freshdesk.com"
            target="_blank"
            rel="noopener noreferrer"
            styleName="footer__nav__item__link"
          >
            <FormattedMessage {...messages.support} />
          </a>
          <br />
          <Link to="/company-values" styleName="footer__nav__item__link">
            <FormattedMessage {...messages.companyValues} />
          </Link>
          <br />
          <Link to="/about-us" styleName="footer__nav__item__link">
            <FormattedMessage {...messages.aboutUs} />
          </Link>
        </div>
      </div>
    );
  }

  renderMobileNav() {
    const { showAddNewCityModal } = this.props;

    return (
      <div styleName="footer__nav">
        <div styleName="footer__nav__item">
          <Link to="/allevents" styleName="footer__nav__item__link">
            <FormattedMessage {...phrases.allEvents} />
          </Link>
          <br />
          <button
            type="button"
            styleName="footer__nav__item__link"
            onClick={showAddNewCityModal}
          >
            <FormattedMessage {...actionsMessages.addNewCity} />
          </button>
          <br />
          <Link to="/demo-profiles" styleName="footer__nav__item__link">
            <FormattedMessage {...messages.demoPages} />
          </Link>
        </div>

        <div styleName="footer__nav__item">
          <a
            href="https://evtlife.freshdesk.com"
            target="_blank"
            rel="noopener noreferrer"
            styleName="footer__nav__item__link"
          >
            <FormattedMessage {...messages.support} />
          </a>
          <br />
          <Link to="/company-values" styleName="footer__nav__item__link">
            <FormattedMessage {...messages.companyValues} />
          </Link>
          <br />
          <Link to="/about-us" styleName="footer__nav__item__link">
            <FormattedMessage {...messages.aboutUs} />
          </Link>
        </div>
      </div>
    );
  }

  renderNav = isDesktop =>
    isDesktop ? this.renderDesktopNav() : this.renderMobileNav();

  renderSocials() {
    return (
      <div styleName="footer__socials">
        <a
          href="https://www.facebook.com/eventifylife"
          title="Eventify Facebook page"
          target="_blank"
          styleName="footer__socials__item"
          rel="noopener noreferrer"
        >
          <Icon
            source="fa"
            name={['fab', 'facebook-f']}
            color="inherit"
            fontSize="23px"
            containerClassName={styles.footer__socials__item__icon}
          />
        </a>

        <a
          href="https://www.youtube.com/channel/UCOvE7ehIpVSZZjnTR09zOsA"
          title="Eventify YouTube channel"
          target="_blank"
          styleName="footer__socials__item"
          rel="noopener noreferrer"
        >
          <Icon
            source="fa"
            name={['fab', 'youtube']}
            color="inherit"
            fontSize="20px"
            containerClassName={styles.footer__socials__item__icon}
          />
        </a>

        <a
          href="https://www.linkedin.com/company-beta/17898577"
          title="Eventify Linkedin page"
          target="_blank"
          styleName="footer__socials__item"
          rel="noopener noreferrer"
        >
          <Icon
            source="fa"
            name={['fab', 'linkedin-in']}
            color="inherit"
            fontSize="20px"
            containerClassName={styles.footer__socials__item__icon}
          />
        </a>
      </div>
    );
  }

  renderCopyright() {
    const now = new Date();
    const year = now.getFullYear();

    return (
      <div styleName="footer__copyright">
        <span styleName="footer__copyright__text">
          {`Copyright © ${year} Eventify Life`}
        </span>
      </div>
    );
  }

  render() {
    return (
      <div styleName="footer">
        <div styleName="footer__inner">
          <div styleName="footer__nav_and_socials">
            <MediaQuery minWidth={768}>{this.renderNav}</MediaQuery>

            {this.renderSocials()}
          </div>

          {this.renderCopyright()}
        </div>
      </div>
    );
  }
}

Footer.propTypes = {
  showAddNewCityModal: PropTypes.func.isRequired,
};

Footer.defaultProps = {};

function mapDispatchToProps(dispatch) {
  return {
    showAddNewCityModal: () =>
      dispatch(
        modalAction.showModal({
          titleIntl: actionsMessages.addNewCity,
          size: 'xmedium',
          theme: 'light',
          children: ({ hideModal }) => (
            <AddCityFormContainer onCancelClick={hideModal} />
          ),
        }),
      ),
  };
}

export default connect(null, mapDispatchToProps)(Footer);
