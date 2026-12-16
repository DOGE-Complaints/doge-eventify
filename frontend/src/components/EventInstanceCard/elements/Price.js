import React from 'react';
import PropTypes from 'prop-types';
import { FormattedMessage } from 'react-intl';
import _ from 'lodash';

import { PricePerEnum } from 'core/evt-enums';
import FormattedPrice from 'components/FormattedPrice';
import { words } from 'commonMessages';
import Icon from 'components/Icon';
import styles from './styles.scss';

function Price({ price }) {
  if (!price) {
    return (
      <div styleName="price price--free">
        <Icon
          name="free"
          fontSize="16px"
          containerClassName={styles.price__icon}
          color="orange"
        />
        <FormattedMessage {...words.free} />
      </div>
    );
  }

  const pricePer = PricePerEnum.of(_.get(price, 'per'));
  const iso = _.get(price, 'currency.iso');
  const amount = _.get(price, 'amount');

  return (
    <div styleName="price">
      <Icon
        name="ticket"
        color="purple"
        fontSize="16px"
        containerClassName={styles.price__icon}
      />
      <FormattedMessage {...pricePer.translate} />
      <span>: </span>
      <FormattedPrice currencyCode={iso} value={amount} />
    </div>
  );
}

Price.propTypes = {
  price: PropTypes.object,
};

Price.defaultProps = {
  price: null,
};

export default Price;
