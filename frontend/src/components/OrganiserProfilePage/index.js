/**
 * OrganiserProfilePage
 */

import PropTypes from 'prop-types';

import React from 'react';
import Helmet from 'react-helmet';
import { FormattedMessage } from 'react-intl';
import shortId from 'shortid';
import Linkifier from 'react-linkifier';
import _ from 'lodash';
import { Element as ReactScrollElement } from 'react-scroll';

import Translate, { withTranslate } from 'containers/Translate';
import OrganiserStarRating from 'containers/OrganiserStarRating';
import { Grid } from 'components/Grid';
import Heading from 'components/Heading';
import ResponsiveImg from 'components/ResponsiveImg';
import ShareButton from 'components/ShareButton';
import Gallery from 'components/Gallery';
import VideoGallery from 'components/VideoGallery';
import OrganiserContacts from 'components/OrganiserContacts';
import OrganiserEvents from 'containers/OrganiserEvents';
import OrganiserFollowButton from 'containers/OrganiserFollowButton';
import AnchorMenu from 'components/AnchorMenu';
import { UrlTypesEnum } from 'core/evt-enums';
import { CreateProfileButton } from 'components/OrganiserWizard';
import Button from 'components/Button';
import { words, phrases } from 'commonMessages';
import messages from './messages';

import './styles.scss';

const propTypes = {
  organiser: PropTypes.object.isRequired,
  eventEntities: PropTypes.object.isRequired,
  onRate: PropTypes.func.isRequired,
  onRateFallback: PropTypes.func.isRequired,
  translate: PropTypes.func.isRequired,

  organiserDontHaveEvents: PropTypes.bool,
};

const defaultProps = {
  organiserDontHaveEvents: false,
};

const sectionsSfx = shortId.generate();
const sections = {
  desc: `description-${sectionsSfx}`,
  gallery: `gallery-${sectionsSfx}`,
  videos: `videos-${sectionsSfx}`,
  events: `events-${sectionsSfx}`,
};

const navItems = [
  {
    name: 'description',
    section: sections.desc,
    message: words.description,
    titleIntl: words.description,
    linkProps: { offset: -70 },
  },
  {
    name: 'images',
    section: sections.gallery,
    message: words.gallery,
    titleIntl: words.gallery,
  },
  {
    name: 'videos',
    section: sections.videos,
    message: words.videos,
    titleIntl: words.videos,
  },
  {
    name: 'events',
    section: sections.events,
    message: words.events,
    titleIntl: words.events,
  },
];

class OrganiserProfilePage extends React.PureComponent {
  refSidebar = sidebar => {
    this.sidebarElement = sidebar;
  };

  renderFormats() {
    const { eventEntities } = this.props;
    const formats = _.get(eventEntities, 'format', []);
    return _.isEmpty(formats) ? null : (
      <div styleName="green-list">
        {formats.map(format => (
          <div key={format.id} styleName="green-list__item">
            <button
              type="button"
              styleName="green-list__item__btn"
              onClick={() => {}}
            >
              <Translate value={format.title} />
            </button>
          </div>
        ))}
      </div>
    );
  }

  renderTags() {
    const { organiser } = this.props;
    const organiserTags = _.get(organiser, 'tags') || [];

    return _.isEmpty(organiserTags) ? null : (
      <div styleName="green-list">
        {organiserTags.map(tag => (
          <div key={tag.id} styleName="green-list__item">
            <div styleName="tag">
              <Translate value={tag.title} />
            </div>
          </div>
        ))}
      </div>
    );
  }

  renderContacts() {
    const { organiser } = this.props;
    const urls = _.get(organiser, 'urls', []);
    const urlsToShow = _.filter(
      urls,
      url => UrlTypesEnum.of(url.type) !== UrlTypesEnum.EXTERNAL_SIGNUP,
    );
    const contacts = _.get(organiser, 'contacts', []);

    return _.isEmpty(urls) && _.isEmpty(contacts) ? null : (
      <OrganiserContacts contacts={contacts} urls={urlsToShow} />
    );
  }

  renderFollowButton() {
    const { organiser } = this.props;
    const title = _.get(organiser, 'title');
    const id = _.get(organiser, 'id');
    return <OrganiserFollowButton organiserId={id} organiserTitle={title} />;
  }

  renderCreateMyPageButton() {
    const buttonProps = {
      type: 'primary',
      theme: 'fill',
      wide: true,
    };

    return (
      <CreateProfileButton component={Button} {...buttonProps}>
        <FormattedMessage {...messages.createMyOwnPage} />
      </CreateProfileButton>
    );
  }

  renderShareButton() {
    return (
      <div styleName="main__header__right">
        <ShareButton />
      </div>
    );
  }

  renderMain() {
    const {
      organiser,
      onRate,
      onRateFallback,
      organiserDontHaveEvents,
    } = this.props;
    const title = _.get(organiser, 'title');
    const description = _.get(organiser, 'description');
    const rating = _.get(organiser, 'rating');
    const votesCount = _.get(organiser, 'votesCount');
    const userVote = _.get(organiser, ['vote', 'vote']);
    const ratingReadOnly = false;
    const images = _.get(organiser, 'images', []).map(
      ({ url, links, width, height }) => ({
        src: url,
        thumbnail: _.get(links, ['thumb', 'sm']),
        width,
        height,
      }),
    );
    const videoUrls = _.map(_.get(organiser, 'videoUrls', []), 'url');
    const formats = this.renderFormats();
    const tags = this.renderTags();
    const contacts = this.renderContacts();
    const anchorMenuSections = navItems.filter(
      ({ name }) =>
        !_.some([
          name === 'images' && _.isEmpty(images),
          name === 'videos' && _.isEmpty(videoUrls),
          name === 'events' && organiserDontHaveEvents,
        ]),
    );
    const isDemo = !_.isNil(this.props.organiser.demoLang);

    return (
      <main styleName="main">
        <AnchorMenu
          container={this}
          sections={anchorMenuSections}
          wrapperMargin="-12px 0 12px"
          extraRight={this.renderShareButton()}
        />

        <Heading styleName="title" tagName="h1" level={1} weight="regular">
          <Translate value={title} />
        </Heading>

        <div styleName="rating">
          <OrganiserStarRating organiserId={organiser.id} />
        </div>

        <div styleName="main__block main__block--sm-visible">
          <hr />
          {tags && (
            <div>
              {tags}
              <hr />
            </div>
          )}
          {formats && (
            <div>
              {formats}
              <hr />
            </div>
          )}
          {isDemo ? this.renderCreateMyPageButton() : this.renderFollowButton()}
          <hr />
        </div>

        <ReactScrollElement name="description">
          <div styleName="description">
            <Translate value={description} multiLine>
              {translation => (
                <Linkifier target="_blank">{translation}</Linkifier>
              )}
            </Translate>
          </div>
        </ReactScrollElement>

        {!_.isEmpty(images) && (
          <ReactScrollElement name="images">
            <div styleName="main__block" id={sections.gallery}>
              <Heading
                styleName="main__block__title main__block__title--xs-hidden"
                level={2}
                color="purple"
                weight="regular"
                uppercase
              >
                <FormattedMessage {...phrases.photoGallery} />
              </Heading>

              <Gallery numberThumbnailsShow={5} images={images} />
            </div>
          </ReactScrollElement>
        )}

        {!_.isEmpty(videoUrls) && (
          <ReactScrollElement name="videos">
            <div styleName="main__block" id={sections.videos}>
              <Heading
                styleName="main__block__title"
                level={2}
                color="purple"
                weight="regular"
                uppercase
              >
                <FormattedMessage {...words.videos} />
              </Heading>

              <VideoGallery urls={videoUrls} />
            </div>
          </ReactScrollElement>
        )}

        {contacts && (
          <div styleName="main__block main__block--xs-visible">
            <Heading
              styleName="main__block__title"
              level={2}
              color="purple"
              weight="regular"
              uppercase
            >
              <FormattedMessage {...words.contacts} />
            </Heading>

            {contacts}
          </div>
        )}
      </main>
    );
  }

  renderSidebar() {
    const formats = this.renderFormats();
    const contacts = this.renderContacts();
    const tags = this.renderTags();
    const isDemo = !_.isNil(this.props.organiser.demoLang);

    return (
      <aside styleName="sidebar">
        <div styleName="sidebar__block">
          {isDemo ? this.renderCreateMyPageButton() : this.renderFollowButton()}
        </div>

        {formats && (
          <div styleName="sidebar__block">
            <div styleName="sidebar__block__title">
              <FormattedMessage {...words.formats} />
            </div>
            {formats}
          </div>
        )}

        {contacts && (
          <div styleName="sidebar__block">
            <div styleName="sidebar__block__title">
              <FormattedMessage {...words.contacts} />
            </div>

            {contacts}
          </div>
        )}

        {tags && (
          <div styleName="sidebar__block">
            <div styleName="sidebar__block__title">
              <FormattedMessage {...words.tags} />
            </div>
            {tags}
          </div>
        )}
      </aside>
    );
  }

  renderEvents() {
    const { organiser } = this.props;

    return (
      <ReactScrollElement name="events">
        <div styleName="main__block" id={sections.events}>
          <OrganiserEvents organiserId={organiser.id} />
        </div>
      </ReactScrollElement>
    );
  }

  render() {
    const { organiser, translate } = this.props;
    const images = _.get(organiser, 'images', []);
    const coverMediaId = _.get(organiser, 'coverMediaId');
    const coverMedia = _.find(images, ['id', coverMediaId]);
    const detailsImages = _.get(coverMedia, 'links.details');
    const coverSrcset =
      _.isObject(detailsImages) && _.size(detailsImages) > 0
        ? _.map(detailsImages, (src, size) => ({ src, size }))
        : [{ src: _.get(coverMedia, 'url'), size: 'lg' }];
    const metaTitle = _.truncate(translate(organiser.title), { length: 100 });
    const metaDesc = _.truncate(translate(organiser.description), {
      length: 100,
    });
    return (
      <Grid maxWidth={1128} styleName="grid">
        <Helmet
          title={metaTitle}
          meta={[{ name: 'description', content: metaDesc }]}
        />
        <div styleName="container">
          <div styleName="cover">
            <ResponsiveImg
              images={coverSrcset}
              defaultSrc={_.get(
                detailsImages,
                'sm',
                _.get(coverMedia, 'url', 'sm'),
              )}
              styleName="cover__img"
            />
          </div>
          <div styleName="content">
            <div styleName="content__main">{this.renderMain()}</div>
            <div styleName="content__sidebar" ref={this.refSidebar}>
              {this.renderSidebar()}
            </div>
          </div>
        </div>
        {this.renderEvents()}
      </Grid>
    );
  }
}

OrganiserProfilePage.propTypes = propTypes;
OrganiserProfilePage.defaultProps = defaultProps;

export default withTranslate(OrganiserProfilePage);
