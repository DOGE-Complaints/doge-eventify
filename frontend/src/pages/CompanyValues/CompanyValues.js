/**
 * CompanyValuesPage
 */

import React from 'react';
import Helmet from 'react-helmet';
import {
  FormattedMessage,
  FormattedHTMLMessage,
  intlShape,
  injectIntl,
} from 'react-intl';
import loadScript from 'load-script';

import EvtConfig from 'core/evt-config';
import { notificationsEvents } from 'core/notifications';
import { Grid } from 'components/Grid';
import Heading from 'components/Heading';

import { phrases, notifications } from 'commonMessages';
import CompanyValuesPageForm from './Form';
import section1ImgSrc from './images/section-1-img.svg';
import section2ImgSrc from './images/section-2-img.svg';
import section3ImgSrc from './images/section-3-img.svg';
import section4ImgSrc from './images/section-4-img.svg';
import mediumLogoSrc from './images/medium-logo.png';
import messages from './messages';
import './styles.scss';

const propTypes = {
  intl: intlShape.isRequired,
};

class CompanyValuesPage extends React.PureComponent {
  componentDidMount() {
    if (window.emailjs) return;
    loadScript(EvtConfig.emailjs.scriptSrc, err => {
      if (!err) {
        window.emailjs.init(EvtConfig.emailjs.user);
      }
    });
  }

  handleSubmitForm = values => {
    if (!window.emailjs) return false;

    return window.emailjs.send('eventify', 'company_values', {
      ...values,
      to_name: 'Eventify Team',
    });
  };

  handleSubmitSuccessForm = (action, dispatch, form) => {
    const { intl: { formatMessage } } = this.props;
    notificationsEvents.addNotification({
      status: 'success',
      message: formatMessage(notifications.msgSuccessfullySent),
    });
    form.reset();
  };

  render() {
    const { intl: { formatMessage } } = this.props;
    return (
      <Grid maxWidth={1080} wide>
        <Helmet title={formatMessage(messages.metaTitle)} />

        <Heading level={1} weight="regular" align="center">
          <FormattedMessage {...messages.header} />
        </Heading>

        <div styleName="sections">
          <div styleName="section">
            <div styleName="section__desc">
              <div styleName="section__desc__title">
                <FormattedMessage {...messages.section1Title} />
              </div>
              <FormattedHTMLMessage {...messages.section1Desc} />
              <br />
              <a
                href="http://www.timewellspent.io"
                target="_blank"
                rel="noopener noreferrer"
              >
                http://www.timewellspent.io
              </a>
            </div>
            <div styleName="section__img">
              <img src={section1ImgSrc} alt="" />
            </div>
          </div>

          <div styleName="section">
            <div styleName="section__desc">
              <div styleName="section__desc__title">
                <FormattedMessage {...messages.section2Title} />
              </div>
              <FormattedMessage {...messages.section2Desc} />
            </div>
            <div styleName="section__img">
              <img src={section2ImgSrc} alt="" />
            </div>
          </div>

          <div styleName="section">
            <div styleName="section__desc">
              <div styleName="section__desc__title">
                <FormattedMessage {...messages.section3Title} />
              </div>
              <FormattedMessage {...messages.section3Desc} />
            </div>
            <div styleName="section__img">
              <img src={section3ImgSrc} alt="" />
            </div>
          </div>

          <div styleName="section">
            <div styleName="section__desc">
              <div styleName="section__desc__title">
                <FormattedMessage {...messages.section4Title} />
              </div>
              <FormattedMessage {...messages.section4Desc} />
            </div>
            <div styleName="section__img">
              <img src={section4ImgSrc} alt="" />
            </div>
          </div>
        </div>

        <div styleName="medium-link">
          <div styleName="medium-link__caption">
            <FormattedMessage {...messages.mediumLinkCaption} />
          </div>
          <a
            styleName="medium-link__logo"
            href="https://medium.com/@evt.life"
            target="_blank"
            rel="noopener noreferrer"
          >
            <img src={mediumLogoSrc} alt="" />
          </a>
        </div>

        <Heading level={1} weight="regular" align="center" tagName="div">
          <FormattedMessage {...phrases.getInTouch} />
        </Heading>

        <div styleName="form">
          <CompanyValuesPageForm
            onSubmit={this.handleSubmitForm}
            onSubmitSuccess={this.handleSubmitSuccessForm}
          />
        </div>
      </Grid>
    );
  }
}

CompanyValuesPage.propTypes = propTypes;

export default injectIntl(CompanyValuesPage);
