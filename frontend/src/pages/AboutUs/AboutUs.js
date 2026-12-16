/**
 * AboutUsPage
 */

import React from 'react';
import Helmet from 'react-helmet';
import {
  FormattedMessage,
  FormattedHTMLMessage,
  injectIntl,
  intlShape,
} from 'react-intl';
import loadScript from 'load-script';
import shortId from 'shortid';

import EvtConfig from 'core/evt-config';
import { notificationsEvents } from 'core/notifications';
import { Grid } from 'components/Grid';
import Heading from 'components/Heading';

import { phrases, notifications } from 'commonMessages';
import AboutUsPageForm from './Form';
import section1ImgSrc from './images/section-1-img.svg';
import section2ImgSrc from './images/section-2-img.svg';
import section3ImgSrc from './images/section-3-img.svg';
import section4ImgSrc from './images/section-4-img.svg';
import anastasiaPhotoSrc from './images/team/anastasia.png';
import danilaPhotoSrc from './images/team/danila.png';
import evgeniyaSlinkoPhotoSrc from './images/team/evgeniya-slinko.png';
import evgenyPhotoSrc from './images/team/evgeny.png';
import jorenPhotoSrc from './images/team/joren.png';
import kseniaPhotoSrc from './images/team/ksenia.png';
import nikolayPhotoSrc from './images/team/nikolay.png';
import sergeyRogachevPhotoSrc from './images/team/sergey-rogachev.png';
import glebPhotoSrc from './images/team/gleb.png';
import sergeyRoskachPhotoSrc from './images/team/sergey-roskach.png';
import geertPhotoSrc from './images/team/geert.png';
import messages from './messages';
import './styles.scss';

const propTypes = {
  intl: intlShape.isRequired,
};

const teamPart1 = [
  {
    img: anastasiaPhotoSrc,
    name: messages.anastasiaParfenova,
    func: messages.projectManager,
  },
  {
    img: geertPhotoSrc,
    name: messages.geertFernhout,
    func: messages.marketingDirector,
  },
  {
    img: danilaPhotoSrc,
    name: messages.danilaBuyanov,
    func: messages.systemAdministrator,
  },
  {
    img: evgenyPhotoSrc,
    name: messages.evgenyLobanov,
    func: messages.uxDesigner,
  },
];
const teamPart2 = [
  {
    img: glebPhotoSrc,
    name: messages.glebAndreev,
    func: messages.juniorFrontendDeveloper,
  },
  {
    img: sergeyRoskachPhotoSrc,
    name: messages.sergeyRoskach,
    func: messages.qaSpecialist,
  },
  {
    img: sergeyRogachevPhotoSrc,
    name: messages.sergeyRogachev,
    func: messages.frontendDeveloper,
  },
  {
    img: kseniaPhotoSrc,
    name: messages.kseniaSmirnova,
    func: messages.contentManager,
  },
  {
    img: nikolayPhotoSrc,
    name: messages.nikolayShangin,
    func: messages.backendDeveloper,
  },
];

class AboutUsPage extends React.PureComponent {
  componentDidMount() {
    if (window && window.emailjs) return;
    loadScript(EvtConfig.emailjs.scriptSrc, err => {
      if (!err) {
        window.emailjs.init(EvtConfig.emailjs.user);
      }
    });
  }

  handleSubmitForm = values => {
    if (!window.emailjs) return false;

    return window.emailjs.send('eventify', 'about_us_get_in_touch', {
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
    const section2List = formatMessage(messages.section2List);
    const section2ListItems = section2List.split('|');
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
              <ul styleName="section__desc__list">
                {section2ListItems.map(item => (
                  <li key={shortId.generate()}>{item}</li>
                ))}
              </ul>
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
              <FormattedHTMLMessage {...messages.section3Desc} />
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
              <div styleName="section__desc__part">
                <FormattedMessage {...messages.section4DescPart1} />
              </div>
              <div styleName="section__desc__part">
                <FormattedMessage {...messages.section4DescPart2} />
              </div>
              <div styleName="section__desc__part">
                <FormattedMessage {...messages.section4DescPart3} />
              </div>
              <div styleName="section__desc__part">
                <FormattedMessage {...messages.section4DescPart4} />
              </div>
            </div>
            <div styleName="section__img">
              <img src={section4ImgSrc} alt="" />
            </div>
          </div>
        </div>

        <div styleName="thesis">
          <FormattedMessage {...messages.thesis} />
        </div>

        <div styleName="section section--single">
          <div styleName="section__desc">
            <div styleName="section__desc__title">
              <FormattedMessage {...messages.aboutTeamTitle} />
            </div>
            <FormattedHTMLMessage {...messages.aboutTeamDesc} />
          </div>
        </div>

        <div styleName="team">
          <div styleName="team__small-container">
            <div styleName="team__leads">
              <div styleName="team__lead">
                <div styleName="team__lead__head">
                  <div styleName="team__lead__img">
                    <img src={evgeniyaSlinkoPhotoSrc} alt="" />
                  </div>
                  <div styleName="team__lead__name">
                    <FormattedMessage {...messages.evgeniyaSlinko} />
                    <div styleName="team__lead__name__caption">
                      <FormattedMessage {...messages.ceoAndFounder} />
                    </div>
                  </div>
                </div>
                <div styleName="team__lead__desc">
                  <FormattedHTMLMessage {...messages.aboutCeo} />
                </div>
              </div>

              <div styleName="team__lead">
                <div styleName="team__lead__head">
                  <div styleName="team__lead__img">
                    <img src={jorenPhotoSrc} alt="" />
                  </div>
                  <div styleName="team__lead__name">
                    <FormattedMessage {...messages.jorenDeWachter} />
                    <div styleName="team__lead__name__caption">
                      <FormattedMessage {...messages.coFounderFirstInvestor} />
                    </div>
                  </div>
                </div>
                <div styleName="team__lead__desc">
                  <FormattedHTMLMessage {...messages.aboutCoFounder} />
                </div>
              </div>
            </div>
          </div>

          <div styleName="team__members">
            <div styleName="team__members__row">
              {teamPart1.map(member => (
                <div key={shortId.generate()} styleName="team__member">
                  <div styleName="team__member__img">
                    <img src={member.img} alt="" />
                  </div>
                  <div styleName="team__member__name">
                    <FormattedMessage {...member.name} />
                  </div>
                  <div styleName="team__member__func">
                    <FormattedMessage {...member.func} />
                  </div>
                </div>
              ))}
            </div>

            <div styleName="team__members__row">
              {teamPart2.map(member => (
                <div key={shortId.generate()} styleName="team__member">
                  <div styleName="team__member__img">
                    <img src={member.img} alt="" />
                  </div>
                  <div styleName="team__member__name">
                    <FormattedMessage {...member.name} />
                  </div>
                  <div styleName="team__member__func">
                    <FormattedHTMLMessage {...member.func} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <Heading level={1} weight="regular" align="center" tagName="div">
          <FormattedMessage {...phrases.getInTouch} />
        </Heading>

        <div styleName="form">
          <AboutUsPageForm
            onSubmit={this.handleSubmitForm}
            onSubmitSuccess={this.handleSubmitSuccessForm}
          />
        </div>
      </Grid>
    );
  }
}

AboutUsPage.propTypes = propTypes;

export default injectIntl(AboutUsPage);
