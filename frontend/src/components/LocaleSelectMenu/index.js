/**
 * LocaleSelectMenu
 */

import PropTypes from 'prop-types';
import React from 'react';
import cx from 'classnames';
import { FormattedMessage } from 'react-intl';
import { Overlay } from 'react-overlays';
import { connect } from 'react-redux';
import { createSelector } from 'reselect';
import { compose } from 'recompose';
import _ from 'lodash';

import { selectors as modalProviderSelectors } from 'containers/ModalProvider';
import withUIFlags from 'containers/UIFlags';
import Balloon from './Balloon';

import './styles.scss';
import messages from './messages';

const propTypes = {
  onClick: PropTypes.func.isRequired,
  currentLocale: PropTypes.string.isRequired,

  theme: PropTypes.oneOf(['filled', 'outline']),
  UIFlags: PropTypes.object,
  userLanguages: PropTypes.array,
  multilanguageView: PropTypes.bool,
  noClick: PropTypes.bool,
  modalsHidden: PropTypes.bool,
};

const defaultProps = {
  theme: 'filled',
  UIFlags: {},
  userLanguages: [],
  multilanguageView: false,
  noClick: false,
  modalsHidden: true,
};

class LocaleSelectMenu extends React.PureComponent {
  constructor(props) {
    super(props);

    this.state = {
      showLangBalloon: false,
    };
  }

  componentDidMount() {
    if (typeof window !== 'undefined' && window.requestIdleCallback) {
      window.requestIdleCallback(
        () => {
          const { UIFlags } = this.props;
          const langDialogShown = _.get(UIFlags, 'langDialogShown', false);

          if (!langDialogShown) {
            this.setState({
              showLangBalloon: true,
            });
          }
        },
        { timeout: 40000 },
      );
    }
  }

  handleClick = () => {
    const { noClick } = this.props;
    this.setState({
      showLangBalloon: false,
    });

    if (!noClick) this.props.onClick();
  };

  refLocaleButton = container => {
    this.localeButtonElement = container;
  };

  renderBalloon = () => {
    const { modalsHidden } = this.props;
    const { showLangBalloon } = this.state;
    const showBalloon =
      this.localeButtonElement && showLangBalloon && modalsHidden;

    return (
      <Overlay
        placement="left"
        target={this.localeButtonElement}
        show={!!this.localeButtonElement}
      >
        <Balloon
          onClick={this.handleClick}
          show={showBalloon}
          target={this.localeButtonElement}
        />
      </Overlay>
    );
  };

  renderMultilanguageLabel = () => {
    const { userLanguages } = this.props;
    const languages = userLanguages.join(', ');

    return (
      <span>
        <FormattedMessage {...messages.multilanguageChoice} />{' '}
        <span styleName="languages">{languages}</span>
      </span>
    );
  };

  render() {
    const { currentLocale, theme, multilanguageView } = this.props;
    const styleName = cx('button', {
      'button--filled': theme === 'filled',
      'button--outline': theme === 'outline',
      'button--multilanguage': multilanguageView,
    });

    return (
      <div ref={this.refLocaleButton} styleName="container">
        <button type="button" styleName={styleName} onClick={this.handleClick}>
          {multilanguageView ? this.renderMultilanguageLabel() : currentLocale}
        </button>

        {this.renderBalloon()}
      </div>
    );
  }
}

LocaleSelectMenu.propTypes = propTypes;
LocaleSelectMenu.defaultProps = defaultProps;

const modalsStackSelector = modalProviderSelectors.makeSelectStack();
const modalsHiddenSelector = createSelector(modalsStackSelector, _.isEmpty);

export default compose(
  withUIFlags,
  connect(state => ({ modalsHidden: modalsHiddenSelector(state) })),
)(LocaleSelectMenu);
