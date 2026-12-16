/**
 *
 * PricingPage
 */

import React from 'react';
import Helmet from 'react-helmet';
import cx from 'classnames';
import {
  FormattedMessage,
  FormattedHTMLMessage,
  injectIntl,
  intlShape,
} from 'react-intl';
import shortId from 'shortid';

import { dateTime } from 'commonMessages';
import Icon from 'components/Icon';
import messages from './messages';
import styles from './styles.scss';

function PriceCard({
  title,
  pricesArr,
  isFavorite,
  descHtmlIntl,
  includes,
  formatMessage,
}) {
  const styleName = cx('card', {
    'card--favorite': isFavorite,
  });
  return (
    <div styleName={styleName}>
      {isFavorite && (
        <div styleName="card__ribbon">
          <Icon
            name="star"
            color="inherit"
            fontSize="16px"
            containerClassName={styles['card__ribbon__star']}
          />
        </div>
      )}
      <div styleName="card__title">{title}</div>
      <div styleName="card__body">
        <div styleName="card__pricings">
          {pricesArr.map((price, priceIndex) => {
            const itemStyleName = cx('card__pricings__item', {
              'card__pricings__item--large': pricesArr.length === 1,
            });
            return (
              <div styleName={itemStyleName} key={priceIndex}>
                <div styleName="card__pricings__item__amount">
                  <span styleName="card__pricings__item__amount__currency">
                    ${' '}
                  </span>
                  <span styleName="card__pricings__item__amount__value">
                    {price.amount}
                  </span>
                </div>
                {price.per && (
                  <div styleName="card__pricings__item__per">
                    /{formatMessage(dateTime[price.per.period]).toLowerCase()}&nbsp;
                    <span styleName="card__pricings__item__per__special">
                      {formatMessage(dateTime[price.per.special]).toLowerCase()}
                    </span>
                  </div>
                )}
              </div>
            );
          })}
        </div>
        {includes && (
          <div styleName="card__includes">
            {includes}
            <span styleName="card__includes__plus" />
          </div>
        )}
        <div styleName="card__desc">
          <FormattedHTMLMessage {...descHtmlIntl} />
        </div>
      </div>
    </div>
  );
}

export class PricingPage extends React.PureComponent {
  renderPlanList(list) {
    return list.split('|').map(item => (
      <li key={shortId.generate()}>
        <p>{item}</p>
      </li>
    ));
  }

  render() {
    const { intl: { formatMessage } } = this.props;

    const prices = [
      {
        title: formatMessage(messages.freePlanTitle),
        pricesArr: [{ amount: 0 }],
        descHtmlIntl: messages.freePlanDescription,
      },
      {
        title: formatMessage(messages.minimalistPlanTitle),
        pricesArr: [
          { amount: 5, per: { period: 'month', special: 'annually' } },
          { amount: 7, per: { period: 'month', special: 'monthly' } },
        ],
        includes: formatMessage(messages.freePlanTitle),
        descHtmlIntl: messages.minimalistPlanDescription,
      },
      {
        title: formatMessage(messages.comfortPlanTitle),
        pricesArr: [
          { amount: 10, per: { period: 'month', special: 'annually' } },
          { amount: 12, per: { period: 'month', special: 'monthly' } },
        ],
        includes: formatMessage(messages.minimalistPlanTitle),
        descHtmlIntl: messages.comfortPlanDescription,
        isFavorite: true,
      },
      {
        title: formatMessage(messages.premiumPlanTitle),
        pricesArr: [
          { amount: 20, per: { period: 'month', special: 'annually' } },
          { amount: 22, per: { period: 'month', special: 'monthly' } },
        ],
        includes: 'Comfort',
        descHtmlIntl: messages.premiumPlanDescription,
      },
    ];

    const webSiteLists = [
      formatMessage(messages.tableCellWebSiteFree),
      formatMessage(messages.tableCellWebSiteMinimalist),
      formatMessage(messages.tableCellWebSiteComfort),
      formatMessage(messages.tableCellWebSitePremium),
    ];

    const ticketingLists = {
      comfortList: formatMessage(messages.tableCellTicketingComfort),
      premiumList: formatMessage(messages.tableCellTicketingPremium),
    };

    const analyticsLists = {
      minimalistList: formatMessage(messages.tableCellAnalyticsMinimalist),
      comfortList: formatMessage(messages.tableCellAnalyticsComfort),
    };

    return (
      <div styleName="container">
        <Helmet title={formatMessage(messages.metaTitle)} />

        <div styleName="pricing-cards">
          {prices.map((price, index) => (
            <div key={index} styleName="pricing-cards__item">
              <PriceCard {...price} formatMessage={formatMessage} />
            </div>
          ))}
        </div>

        <div styleName="features-title">
          <FormattedMessage {...messages.tableTitle} />
        </div>

        <div styleName="features-table">
          <div styleName="features-table__row features-table__row--header">
            <div styleName="features-table__col">
              <b>
                <FormattedMessage {...messages.tableCellPlan} />
              </b>
            </div>
            <div styleName="features-table__col">
              <b>
                <FormattedMessage {...messages.freePlanTitle} />
              </b>
            </div>
            <div styleName="features-table__col">
              <b>
                <FormattedMessage {...messages.minimalistPlanTitle} />
              </b>
            </div>
            <div styleName="features-table__col">
              <b>
                <FormattedMessage {...messages.comfortPlanTitle} />
              </b>
            </div>
            <div styleName="features-table__col">
              <b>
                <FormattedMessage {...messages.premiumPlanTitle} />
              </b>
            </div>
          </div>

          <div styleName="features-table__row">
            <div styleName="features-table__col">
              <b>
                <FormattedMessage {...messages.tableCellPrice} />
              </b>
            </div>
            <div styleName="features-table__col">
              <FormattedHTMLMessage {...messages.tableCellPriceFree} />
            </div>
            <div styleName="features-table__col">
              <FormattedHTMLMessage {...messages.tableCellPriceMinimalist} />
            </div>
            <div styleName="features-table__col">
              <FormattedHTMLMessage {...messages.tableCellPriceComfort} />
            </div>
            <div styleName="features-table__col">
              <FormattedHTMLMessage {...messages.tableCellPricePremium} />
            </div>
          </div>

          <div styleName="features-table__row">
            <div styleName="features-table__col">
              <b>
                <FormattedMessage {...messages.tableCellPublishEvents} />
              </b>
            </div>
            <div styleName="features-table__col">
              <Icon
                name="daw"
                color="green"
                fontSize="19px"
                containerClassName={styles['features-table__daw']}
              />
              <FormattedHTMLMessage {...messages.tableCellPublishEventsFree} />
            </div>
            <div styleName="features-table__col">
              <Icon
                name="daw"
                color="green"
                fontSize="19px"
                containerClassName={styles['features-table__daw']}
              />
              <p>
                <FormattedMessage {...messages.tableCellUnlimited} />
              </p>
            </div>
            <div styleName="features-table__col">
              <Icon
                name="daw"
                color="green"
                fontSize="19px"
                containerClassName={styles['features-table__daw']}
              />
              <p>
                <FormattedMessage {...messages.tableCellUnlimited} />
              </p>
            </div>
            <div styleName="features-table__col">
              <Icon
                name="daw"
                color="green"
                fontSize="19px"
                containerClassName={styles['features-table__daw']}
              />
              <p>
                <FormattedMessage {...messages.tableCellUnlimited} />
              </p>
            </div>
          </div>

          <div styleName="features-table__row">
            <div styleName="features-table__col">
              <b>
                <FormattedMessage {...messages.tableCellDirectVisibility} />
              </b>
            </div>
            <div styleName="features-table__col">
              <span styleName="features-table__dash" />
            </div>
            <div styleName="features-table__col">
              <Icon
                name="daw"
                color="green"
                fontSize="19px"
                containerClassName={styles['features-table__daw']}
              />
            </div>
            <div styleName="features-table__col">
              <Icon
                name="daw"
                color="green"
                fontSize="19px"
                containerClassName={styles['features-table__daw']}
              />
            </div>
            <div styleName="features-table__col">
              <Icon
                name="daw"
                color="green"
                fontSize="19px"
                containerClassName={styles['features-table__daw']}
              />
            </div>
          </div>

          <div styleName="features-table__row">
            <div styleName="features-table__col">
              <b>
                <FormattedMessage {...messages.tableCellWebSite} />
              </b>
            </div>

            {webSiteLists.map((webSiteList, index) => (
              <div
                key={index}
                styleName="features-table__col features-table__col--align-top"
              >
                <ul styleName="features-table__list">
                  {this.renderPlanList(webSiteList)}
                </ul>
              </div>
            ))}
          </div>

          <div styleName="features-table__row">
            <div styleName="features-table__col">
              <b>
                <FormattedMessage {...messages.tableCellTicketing} />
              </b>
            </div>
            <div styleName="features-table__col features-table__col--align-top">
              <span styleName="features-table__dash" />
            </div>
            <div styleName="features-table__col features-table__col--align-top">
              <Icon
                name="daw"
                color="green"
                fontSize="19px"
                containerClassName={styles['features-table__daw']}
              />
              <FormattedHTMLMessage
                {...messages.tableCellTicketingMinimalist}
              />
            </div>
            <div styleName="features-table__col features-table__col--align-top">
              <Icon
                name="daw"
                color="green"
                fontSize="19px"
                containerClassName={styles['features-table__daw']}
              />
              <p>
                <FormattedMessage {...messages.tableCellUnlimited} />
              </p>
              <ul styleName="features-table__list">
                {this.renderPlanList(ticketingLists.comfortList)}
              </ul>
            </div>
            <div styleName="features-table__col features-table__col--align-top">
              <Icon
                name="daw"
                color="green"
                fontSize="19px"
                containerClassName={styles['features-table__daw']}
              />
              <p>
                <FormattedMessage {...messages.tableCellUnlimited} />
              </p>
              <ul styleName="features-table__list">
                {this.renderPlanList(ticketingLists.premiumList)}
              </ul>
            </div>
          </div>

          <div styleName="features-table__row">
            <div styleName="features-table__col">
              <b>
                <FormattedMessage {...messages.tableCellAnalytics} />
              </b>
            </div>
            <div styleName="features-table__col features-table__col--align-top">
              <FormattedHTMLMessage {...messages.tableCellAnalyticsFree} />
            </div>
            <div styleName="features-table__col features-table__col--align-top">
              <ul styleName="features-table__list">
                {this.renderPlanList(analyticsLists.minimalistList)}
              </ul>
            </div>
            <div styleName="features-table__col features-table__col--align-top">
              <ul styleName="features-table__list">
                {this.renderPlanList(analyticsLists.comfortList)}
              </ul>
            </div>
            <div styleName="features-table__col features-table__col--align-top">
              <FormattedHTMLMessage {...messages.tableCellAnalyticsPremium} />
            </div>
          </div>
        </div>
      </div>
    );
  }
}

PricingPage.propTypes = {
  intl: intlShape.isRequired,
};

export default injectIntl(PricingPage);
