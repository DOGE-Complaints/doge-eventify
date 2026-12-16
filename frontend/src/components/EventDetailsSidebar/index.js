/**
 * EventDetailsSidebar
 */

import PropTypes from 'prop-types';

import React from 'react';
import { createStructuredSelector } from 'reselect';
import { FormattedMessage } from 'react-intl';
import { connect } from 'react-redux';
import _ from 'lodash';
import shortId from 'shortid';
import cx from 'classnames';
import { compose } from 'recompose';

import { withViewport } from 'core/responsive';
import { words, phrases, actionsMessages } from 'commonMessages';
import { actions as modalActions } from 'containers/ModalProvider';
import Icon from 'components/Icon';
import ExternalLink from 'components/ExternalLink';
import LightTooltip from 'components/LightTooltip';
import FormattedPrice from 'components/FormattedPrice';
import Translate from 'containers/Translate';
import { PricePerEnum, PaymentMethodEnum, UrlTypesEnum } from 'core/evt-enums';
import ContactPageLink from 'components/ContactPageLink';
import Truncated from 'components/Truncated';
import TextWithLinks from 'components/TextWithLinks';
import TruncatedContactsBtn from 'components/TruncatedContactsBtn';
import { events as modalEvents } from 'containers/ModalProvider';
import { getPhoneTruncateLength } from 'utils/phoneTruncate';
import PricesModal from './PricesModal';
import styles from './styles.scss';

const propTypes = {
  contacts: PropTypes.array,
  urls: PropTypes.array,
  prices: PropTypes.array,
  paymentOptions: PropTypes.array,
  priceOnly: PropTypes.bool,
  style: PropTypes.object,
  renderOrganiserProfileBtn: PropTypes.func,
  pricingComment: PropTypes.object,
  pricesOnly: PropTypes.bool,
  withoutPrices: PropTypes.bool,
  isPreview: PropTypes.bool,
  isMobile: PropTypes.bool,
};

const defaultProps = {
  contacts: [],
  urls: [],
  priceOnly: false,
  paymentOptions: [],
  prices: [],
  style: null,
  renderOrganiserProfileBtn: null,
  pricingComment: null,
  pricesOnly: false,
  withoutPrices: false,
  isPreview: false,
  isMobile: false,
};

const propsSelector = createStructuredSelector({
  prices: props => {
    const prices = _.get(props, 'prices') || [];

    if (_.size(prices) === 1) {
      const price = prices[0];
      return [
        {
          key: shortId.generate(),
          pricesArr: [
            {
              id: price.id,
              amount: price.amount,
              currency: price.currencyIso,
              perIntl: PricePerEnum.of(price.per).translate,
            },
          ],
        },
      ];
    }

    const defaultCategoryId = shortId.generate();
    const finalPriceCategories = _.map(
      prices,
      price =>
        _.isNull(price.priceCategory)
          ? { ...price, priceCategoryId: defaultCategoryId }
          : price,
    );

    const priceCategories =
      _.size(finalPriceCategories) > 1
        ? _.uniqBy(
            finalPriceCategories
              .map(({ priceCategory, priceCategoryId }) => ({
                id: priceCategory
                  ? _.get(priceCategory, 'id')
                  : priceCategoryId,
                title: priceCategory ? _.get(priceCategory, 'title') : null,
              }))
              .filter(({ id }) => !!id),
            'id',
          )
        : [];
    const pricesByCategoryId = _.groupBy(
      finalPriceCategories,
      'priceCategoryId',
    );

    return priceCategories.length
      ? priceCategories.map((category, index) => {
          const pricesArr = pricesByCategoryId[category.id]
            .map(({ id, amount, currencyIso, per }) => ({
              id,
              amount,
              currency: currencyIso,
              perIntl: PricePerEnum.of(per).translate,
            }))
            .sort((p1, p2) => _.toNumber(p1.amount) - _.toNumber(p2.amount));
          return {
            key: `${category.id}_${index}`,
            title: category.title ? <Translate value={category.title} /> : null,
            pricesArr,
          };
        })
      : [];
  },
  paymentOptionsByLocation: props => {
    const locations = _.filter(
      props.locations,
      loc => !_.isEmpty(loc.paymentOptions),
    );
    const showLocation = _.size(locations) > 1;
    return _.map(locations, loc => {
      let location;
      if (showLocation) {
        location = {};
        location.address = _.get(loc, ['address', 'address']);
        const placeTitle = _.get(loc, ['place', 'title'], null);
        const isPlacePublished = _.get(loc, ['place', 'published']);
        if (placeTitle && isPlacePublished) {
          location.placeTitle = placeTitle;
        }
      }

      return {
        paymentOptions: loc.paymentOptions.map(
          ({ id, details, paymentMethod, url }) => {
            const enumObj = PaymentMethodEnum.of(paymentMethod);
            let iconSize = '16px';
            if (enumObj === PaymentMethodEnum.BANK_TRANSFER) {
              iconSize = '21px';
            } else if (enumObj === PaymentMethodEnum.CASH) {
              iconSize = '19px';
            } else if (enumObj === PaymentMethodEnum.ONLINE_BOOKING) {
              iconSize = '15px';
            }
            const filteredDetails = _.omitBy(details, _.isNil);
            const detailsExist = _.size(filteredDetails) > 0;
            return {
              id,
              details: detailsExist ? filteredDetails : null,
              methodIntl: enumObj.translate,
              url: enumObj === PaymentMethodEnum.ONLINE_BOOKING ? url : null,
              icon: enumObj.icon,
              iconSize,
            };
          },
        ),
        location,
      };
    });
  },
  contacts: props =>
    _.map(_.get(props, 'contacts', []), c => ({
      ...c,
      phones: _.filter(c.phones, phone => {
        const nonZeroDigits = phone.match(/[1-9]/g);

        return _.isArray(nonZeroDigits) && !_.isEmpty(nonZeroDigits);
      }),
    })),
});

class EventDetailsSidebar extends React.PureComponent {
  constructor(props) {
    super(props);

    this.state = {
      showPricingCommentTooltip: false,
      show: {},
    };
  }

  handlePhones(contactId) {
    this.setState(prevState => ({
      show: {
        ...prevState.show,
        [contactId]: {
          ..._.get(prevState.show, contactId, {}),
          phones: true,
        },
      },
    }));
  }

  handleEmails(contactId) {
    this.setState(prevState => ({
      show: {
        ...prevState.show,
        [contactId]: {
          ..._.get(prevState.show, contactId, {}),
          emails: true,
        },
      },
    }));
  }

  handlePricesShowMoreClick = e => {
    e.preventDefault();
    const { prices } = propsSelector(this.props);

    this.props.showPricesModal(prices);
  };

  showPricingCommentTooltip = () => {
    if (!this.state.showPricingCommentTooltip) {
      this.setState({
        showPricingCommentTooltip: true,
      });
    }
  };

  hidePricingCommentTooltip = () => {
    this.setState({
      showPricingCommentTooltip: false,
    });
  };

  togglePricingCommentTooltip = () => {
    this.setState({
      showPricingCommentTooltip: !this.state.showPricingCommentTooltip,
    });
  };

  refPricingCommentElement = pricingCommentElement => {
    this.pricingCommentElement = pricingCommentElement;
  };

  renderPricingComment = () => {
    const { isMobile, pricingComment, isPreview } = this.props;
    const isEmpty = _.some([
      !_.isObject(pricingComment),
      _.isEmpty(_.filter(pricingComment)),
      _.keys(pricingComment).length === 0,
    ]);
    if (isEmpty) return null;

    const truncateLength = 50;

    const pricingCommentButtonStyleName = cx('pricing-comment__more', {
      'pricing-comment__more--disabled': isPreview,
    });

    return (
      <div styleName="pricing-comment" ref={this.refPricingCommentElement}>
        <Translate value={pricingComment}>
          {text => {
            const truncated = text.length > truncateLength;
            return (
              <div>
                <span styleName="pricing-comment__truncated">
                  <TextWithLinks
                    value={text}
                    truncate
                    multiLine
                    withoutLinks={isPreview}
                  />
                </span>

                {truncated && (
                  <button
                    type="button"
                    styleName={pricingCommentButtonStyleName}
                    onMouseMove={
                      isMobile ? null : this.showPricingCommentTooltip
                    }
                    onMouseLeave={
                      isMobile ? null : this.hidePricingCommentTooltip
                    }
                    onClick={isMobile ? this.togglePricingCommentTooltip : null}
                    disabled={isPreview}
                  >
                    <FormattedMessage {...words.more} />
                  </button>
                )}

                {truncated && (
                  <LightTooltip
                    placement="bottom"
                    styleName="pricing-comment__tooltip"
                    target={this.pricingCommentElement}
                    container={isMobile ? null : this.pricingCommentElement}
                    show={this.state.showPricingCommentTooltip}
                    desktopOnly={false}
                    smallPaddings
                  >
                    <Translate value={pricingComment} multiLine />
                  </LightTooltip>
                )}
              </div>
            );
          }}
        </Translate>
      </div>
    );
  };

  renderPrices() {
    const { prices } = propsSelector(this.props);
    const { pricesOnly, isPreview } = this.props;

    const pricesExists = _.isArray(prices) && !_.isEmpty(prices);
    const firstCategory = pricesExists ? prices[0] : null;
    const showShowMore =
      pricesExists && (firstCategory.pricesArr.length > 3 || prices.length > 1);

    const showMoreButtonStyleName = cx('price__show-more', {
      'price__show-more--disabled': isPreview,
    });

    return (
      <div styleName="block">
        {!pricesOnly && (
          <div styleName="block_title">
            <FormattedMessage {...words.price} />
          </div>
        )}
        {pricesExists ? (
          <div styleName="price">
            {firstCategory.title && (
              <div styleName="price_title">{firstCategory.title}:</div>
            )}
            {/* eslint-disable react/no-array-index-key */}
            {_.take(firstCategory.pricesArr, 3).map(price => {
              if (_.isNull(price.amount)) return null;

              return (
                <div styleName="price_el" key={price.id}>
                  <span styleName="price_el_amount">
                    <FormattedPrice
                      currencyCode={price.currency}
                      value={price.amount}
                    />
                  </span>
                  <span styleName="price_el_per">
                    &nbsp;/<FormattedMessage {...price.perIntl} />
                  </span>
                </div>
              );
            })}
            {/* eslint-enable react/no-array-index-key */}
            {showShowMore && (
              <button
                type="button"
                styleName={showMoreButtonStyleName}
                onClick={this.handlePricesShowMoreClick}
                disabled={isPreview}
              >
                <FormattedMessage {...actionsMessages.showMore} />
                {'...'}
              </button>
            )}
          </div>
        ) : (
          <div styleName="price price--free">
            <Icon
              name="free"
              fontSize="16px"
              containerClassName={styles.price_icon_container}
              color="orange"
            />
            <span styleName="price_el_amount price_el_amount--free">
              <FormattedMessage {...words.free} />
            </span>
          </div>
        )}

        {this.renderPricingComment()}
      </div>
    );
  }

  renderPaymentOptionDetails = details => {
    const { isPreview } = this.props;
    const truncateLength = 72;
    const showDetailsModal = () =>
      modalEvents.showModal({
        size: 'medium',
        children: details,
        withButtons: true,
      });
    const truncated = details.length > truncateLength;

    return (
      <div>
        <span styleName="pricing-comment__truncated">
          {_.truncate(details, { length: truncateLength })}
        </span>

        {truncated && (
          <button
            type="button"
            styleName="pricing-comment__more"
            onClick={showDetailsModal}
            disabled={isPreview}
          >
            <FormattedMessage {...words.more} />
          </button>
        )}
      </div>
    );
  };

  renderPaymentOptions() {
    const { paymentOptionsByLocation } = propsSelector(this.props);
    const { isPreview } = this.props;

    return (
      <div styleName="block">
        <div styleName="block_title">
          <FormattedMessage {...phrases.paymentInstructions} />
        </div>
        {_.map(paymentOptionsByLocation, ({ location, paymentOptions }) => {
          let locTitle;
          if (location) {
            locTitle = (
              <div styleName="payment-option-location">
                {location.placeTitle && (
                  <span>
                    <b>
                      <Translate value={location.placeTitle} />
                    </b>,{' '}
                  </span>
                )}
                {location.address}
              </div>
            );
          }
          return (
            <div key={shortId.generate()} styleName="payment-option-wrap">
              {locTitle}

              {paymentOptions.map(
                ({ details, methodIntl, url, icon, iconSize }) => (
                  <div styleName="payment-option" key={shortId.generate()}>
                    <div styleName="payment-option__type">
                      <Icon
                        name={icon}
                        source="local"
                        color="green"
                        fontSize={iconSize}
                        containerClassName={
                          styles['payment-option__type__icon']
                        }
                      />
                      <FormattedMessage {...methodIntl} />
                    </div>

                    {url && (
                      <span styleName="link-wrap payment-option__link">
                        {isPreview ? (
                          <span>{url}</span>
                        ) : (
                          <ExternalLink url={url} title={url} />
                        )}
                      </span>
                    )}

                    {details && (
                      <Translate value={details}>
                        {this.renderPaymentOptionDetails}
                      </Translate>
                    )}
                  </div>
                ),
              )}
            </div>
          );
        })}
      </div>
    );
  }

  render() {
    const { paymentOptionsByLocation, contacts } = propsSelector(this.props);
    const {
      urls,
      style,
      priceOnly,
      withoutPrices,
      renderOrganiserProfileBtn,
      isPreview,
    } = this.props;

    const urlsToShow = _.filter(
      urls,
      url => UrlTypesEnum.of(url.type) !== UrlTypesEnum.EXTERNAL_SIGNUP,
    );

    if (priceOnly) {
      return this.renderPrices();
    }
    return (
      <div style={style}>
        {_.isFunction(renderOrganiserProfileBtn) && (
          <div styleName="block block--small-offset">
            {renderOrganiserProfileBtn()}
          </div>
        )}

        {withoutPrices || this.renderPrices()}

        {!_.isEmpty(paymentOptionsByLocation) && this.renderPaymentOptions()}

        {(!_.isEmpty(urlsToShow) || !_.isEmpty(contacts)) && (
          <div styleName="block">
            <div styleName="block_title block_title--uppercase">
              <FormattedMessage {...words.contacts} />
            </div>

            {!_.isEmpty(urlsToShow) && (
              <div styleName="block">
                {urlsToShow.map(({ title, url, type }) => (
                  <ContactPageLink
                    key={url}
                    className="contact contact--wo-padding-left"
                    url={url}
                    title={title}
                    type={type}
                    disableLink={isPreview}
                  />
                ))}
              </div>
            )}

            {!_.isEmpty(contacts) && (
              <div>
                {contacts.map(({ title, emails, phones, languages, id }) => (
                  <div styleName="block" key={shortId.generate()}>
                    {title && (
                      <div styleName="contact">
                        <Icon
                          name="user"
                          fontSize="20px"
                          color="green"
                          containerClassName={styles.contact_icon}
                        />
                        {title}
                        {languages &&
                          languages.length && (
                            <span styleName="contact_langs">
                              {' '}
                              ({languages.join(', ')})
                            </span>
                          )}
                      </div>
                    )}

                    {emails &&
                      emails.length > 0 && (
                        <div styleName="contact">
                          <Icon
                            name="mail"
                            fontSize="16px"
                            color="green"
                            containerClassName={styles.contact_icon}
                            className={styles.mail_icon}
                          />
                          <div styleName="contact__inner">
                            {emails.map((email, i) => {
                              const truncLen = Math.min(
                                8,
                                email.split('@')[0].length,
                              );
                              const isNotLast = i < emails.length - 1;
                              const styleName = cx('contact__item', {
                                'contact__item--wide': isNotLast,
                              });
                              return (
                                <div key={email} styleName={styleName}>
                                  <Truncated
                                    component="a"
                                    componentProps={{
                                      target: '_blank',
                                      href: `mailto:${email}`,
                                    }}
                                    truncateLength={truncLen}
                                    show={_.get(
                                      this.state,
                                      ['show', id, 'emails'],
                                      false,
                                    )}
                                  >
                                    {email}
                                  </Truncated>
                                </div>
                              );
                            })}

                            <TruncatedContactsBtn
                              onClick={() => this.handleEmails(id)}
                              show={_.get(
                                this.state,
                                ['show', id, 'emails'],
                                false,
                              )}
                            />
                          </div>
                        </div>
                      )}

                    {phones &&
                      phones.length > 0 && (
                        <div styleName="contact">
                          <Icon
                            name="phone"
                            fontSize="18px"
                            color="green"
                            containerClassName={styles.contact_icon}
                            className={styles.phone_icon}
                          />
                          <div styleName="contact__inner">
                            {phones.map((phone, i) => {
                              const truncLen = getPhoneTruncateLength(phone);
                              const isNotLast = i < phones.length - 1;
                              const styleName = cx('contact__item', {
                                'contact__item--wide': isNotLast,
                              });
                              return (
                                <div key={phone} styleName={styleName}>
                                  <Truncated
                                    component="a"
                                    componentProps={{
                                      target: '_blank',
                                      href: `tel:${phone}`,
                                    }}
                                    truncateLength={truncLen}
                                    show={_.get(
                                      this.state,
                                      ['show', id, 'phones'],
                                      false,
                                    )}
                                  >
                                    {phone}
                                  </Truncated>
                                </div>
                              );
                            })}

                            <TruncatedContactsBtn
                              onClick={() => this.handlePhones(id)}
                              show={_.get(
                                this.state,
                                ['show', id, 'phones'],
                                false,
                              )}
                            />
                          </div>
                        </div>
                      )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    );
  }
}

EventDetailsSidebar.propTypes = propTypes;
EventDetailsSidebar.defaultProps = defaultProps;

function mapDispatchToProps(dispatch) {
  return {
    showPricesModal: prices =>
      dispatch(
        modalActions.showModal({
          component: PricesModal,
          prices,
        }),
      ),
  };
}

export default compose(
  withViewport({
    createProps: viewport => ({ isMobile: viewport.isMobile }),
  }),
  connect(null, mapDispatchToProps),
)(EventDetailsSidebar);
