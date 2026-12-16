/**
 * PlainEventCard
 */

import React from 'react';
import PropTypes from 'prop-types';
import { FormattedMessage } from 'react-intl';
import cx from 'classnames';
import { compose, mapProps } from 'recompose';
import _ from 'lodash';

import withFormats from 'containers/Formats';
import { words, phrases } from 'commonMessages';
import Link from 'containers/Link';
import Translate from 'containers/Translate';
import FormattedPrice from 'components/FormattedPrice';
import Icon from 'components/Icon';
import EditEventButton from 'components/EditEventButton';
import ProgressiveImg from 'components/ProgressiveImg';
import { ExportToCalendarButton } from 'components/ExportToCalendar';
import { AgeCategoryEnum, PricePerEnum } from 'core/evt-enums';
import propsSelector from './propsSelector';
import styles from './styles.scss';

const propTypes = {
  eventId: PropTypes.oneOfType([PropTypes.number, PropTypes.string]).isRequired,
  organiserId: PropTypes.number.isRequired,
  url: PropTypes.string.isRequired,
  coverImages: PropTypes.arrayOf(PropTypes.object).isRequired,
  ageCategories: PropTypes.arrayOf(PropTypes.string).isRequired,
  title: PropTypes.object.isRequired,
  formatTitle: PropTypes.object.isRequired,
  address: PropTypes.string.isRequired,
  exportToCalEventProps: PropTypes.object.isRequired,
  audienceIconName: PropTypes.string.isRequired,

  organiserTitle: PropTypes.object,
  organiserIsApproved: PropTypes.bool,
  coverTinySrc: PropTypes.string,
  price: PropTypes.object,
  adultPresenceMessage: PropTypes.object,
  date: PropTypes.string,
  tags: PropTypes.arrayOf(PropTypes.object),
  languages: PropTypes.arrayOf(PropTypes.string),
  onAgeCategoryClick: PropTypes.func,
  linkTarget: PropTypes.string,
  showLocation: PropTypes.bool,
  withoutBounds: PropTypes.bool,
  withoutInstanceInfo: PropTypes.bool,
  extended: PropTypes.bool,
  style: PropTypes.object,
  extendedStyle: PropTypes.object,
  className: PropTypes.string,
  isPreview: PropTypes.bool,
  withOrganiserTitle: PropTypes.bool,
  onlyApprovedOrganiserTitle: PropTypes.bool,
};

const defaultProps = {
  organiserTitle: null,
  organiserIsApproved: false,
  coverTinySrc: null,
  price: null,
  adultPresenceMessage: null,
  date: null,
  tags: null,
  languages: null,
  onAgeCategoryClick: _.noop,
  linkTarget: null,
  showLocation: false,
  withoutBounds: false,
  withoutInstanceInfo: false,
  extended: false,
  style: null,
  extendedStyle: null,
  className: null,
  isPreview: false,
  withOrganiserTitle: false,
  onlyApprovedOrganiserTitle: false,
};

class PlainEventCard extends React.PureComponent {
  handleAgeCategoryClick = e => {
    e.preventDefault();
    e.stopPropagation();

    this.props.onAgeCategoryClick(e.currentTarget.value);

    return false;
  };

  renderPrice() {
    const { price, exportToCalEventProps, withoutInstanceInfo } = this.props;
    const containerStyleName = cx('price', {
      'price--free': !price,
    });
    const showPrice = price && !_.isNull(price.amount);

    return (
      <div styleName={containerStyleName}>
        {showPrice && (
          <div>
            <Icon
              name="ticket"
              fontSize="16px"
              containerClassName={styles.price_icon_container}
              color="purple"
            />
            <FormattedMessage {...PricePerEnum.of(price.per).translate} />
            <span>: </span>
            <FormattedPrice
              currencyCode={price.currency.iso}
              value={price.amount}
            />
          </div>
        )}
        {!price && (
          <div>
            <Icon
              name="free"
              fontSize="16px"
              containerClassName={styles.price_icon_container}
              color="orange"
            />
            <FormattedMessage {...words.free} />
          </div>
        )}
        {withoutInstanceInfo || (
          <div styleName="price_right_icons">
            <ExportToCalendarButton event={exportToCalEventProps}>
              <Icon
                source="fa"
                name={['far', 'calendar-plus']}
                fontSize="18px"
                color="green"
              />
            </ExportToCalendarButton>
          </div>
        )}
      </div>
    );
  }

  renderExtendedInfo() {
    const {
      ageCategories,
      tags,
      languages,
      adultPresenceMessage,
      audienceIconName,
      extendedStyle,
      isPreview,
    } = this.props;

    const ageCategoriesButtonStyleName = cx('age-categories-list_item', {
      'age-categories-list_item--disabled': isPreview,
    });

    return (
      <div styleName="extended-wrap" style={extendedStyle}>
        <div styleName="age-categories-list" key="ageCategories">
          {ageCategories.map(categoryName => {
            const enumValue = AgeCategoryEnum.of(categoryName);
            return (
              <button
                type="button"
                key={categoryName}
                onClick={this.handleAgeCategoryClick}
                value={categoryName}
                styleName={ageCategoriesButtonStyleName}
                disabled={isPreview}
              >
                <FormattedMessage {...enumValue.translate} />
              </button>
            );
          })}
        </div>

        {tags && (
          <div styleName="tags-list" key="tags">
            {tags.map((tag, tagIndex) => (
              <span key={tagIndex} styleName="tags-list_item">
                #<Translate value={tag.title} />
              </span>
            ))}
          </div>
        )}

        <div styleName="extended-footer" key="footer">
          <div styleName="extended-footer_main">
            {adultPresenceMessage && (
              <div styleName="adult-presence">
                <span>
                  <FormattedMessage {...phrases.adultPresence} />:{' '}
                </span>
                <FormattedMessage {...adultPresenceMessage} />
              </div>
            )}

            {languages && (
              <div styleName="langs-list">
                {languages.map((lang, index) => (
                  <span key={lang} styleName="langs-list">
                    {index > 0 && <span>,&nbsp;</span>}
                    {lang}
                  </span>
                ))}
              </div>
            )}
          </div>

          <Icon name={audienceIconName} color="green" fontSize="26px" />
        </div>
      </div>
    );
  }

  renderCard() {
    const {
      title,
      address,
      date,
      formatTitle,
      coverImages,
      coverTinySrc,
      price,
      showLocation,
      organiserId,
      organiserTitle,
      organiserIsApproved,
      eventId,
      withoutBounds,
      withoutInstanceInfo,
      extended,
      isPreview,
      withOrganiserTitle,
      onlyApprovedOrganiserTitle,
    } = this.props;

    let showOrganiserTitle = false;
    if (withOrganiserTitle) {
      if (onlyApprovedOrganiserTitle) {
        showOrganiserTitle = organiserIsApproved && organiserTitle;
      } else {
        showOrganiserTitle = organiserTitle;
      }
    }

    const styleName = cx('event', {
      'event--extended': extended,
      'event--without-bounds': withoutBounds,
      'event--link-disabled': isPreview,
    });
    const descInnerStyleName = cx('desc-without-price', {
      'desc-without-price--wo-min-h': !showLocation,
    });

    return (
      <div styleName={styleName}>
        <div styleName="image-wrap">
          <ProgressiveImg
            styleName="image"
            imgClassName={styles.image__element}
            images={coverImages}
            tinySrc={coverTinySrc}
          />
        </div>
        <div styleName="desc">
          <div styleName={descInnerStyleName}>
            <div styleName="title">
              <Translate value={title} />

              {isPreview || (
                <EditEventButton
                  eventId={eventId}
                  organiserId={organiserId}
                  styleName="edit-link"
                  asButton
                  disabled={isPreview}
                />
              )}
            </div>

            <div styleName="format">
              {formatTitle && <Translate value={formatTitle} />}
              {showOrganiserTitle && (
                <span styleName="organiser-title">
                  <Translate value={organiserTitle} />
                </span>
              )}
            </div>
            {!withoutInstanceInfo && date && <div styleName="date">{date}</div>}
            {!withoutInstanceInfo &&
              showLocation && <div styleName="location">{address}</div>}
          </div>

          {this.renderPrice(price)}

          {extended && this.renderExtendedInfo()}
        </div>
      </div>
    );
  }

  render() {
    const {
      url,
      linkTarget,
      style,
      className,
      isPreview,
      extended,
    } = this.props;

    const Container = isPreview ? 'div' : Link;
    const containerProps = isPreview
      ? {}
      : {
          to: url,
          target: linkTarget,
          prefetch: !isPreview && extended,
        };

    const containerStyleName = cx('container', {
      'container--link-disabled': isPreview,
    });

    return (
      <Container
        styleName={containerStyleName}
        className={className}
        style={style}
        {...containerProps}
      >
        {this.renderCard()}
      </Container>
    );
  }
}

PlainEventCard.propTypes = propTypes;
PlainEventCard.defaultProps = defaultProps;

export default compose(
  withFormats,
  mapProps(ownProps => {
    return _.pick(propsSelector(ownProps), _.keys(propTypes));
  }),
)(PlainEventCard);
