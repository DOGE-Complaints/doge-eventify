/**
 * PricesModal
 */

import PropTypes from 'prop-types';
import React from 'react';
import { FormattedMessage } from 'react-intl';

import { actionsMessages } from 'commonMessages';
import ModalDialog from 'components/ModalDialog';
import FormattedPrice from 'components/FormattedPrice';
import Button from 'components/Button';
import messages from './messages';
import './styles.scss';

const propTypes = {
  hideModal: PropTypes.func.isRequired,
  prices: PropTypes.array.isRequired,
};

class PricesModal extends React.PureComponent {
  render() {
    const { prices, hideModal, ...modalProps } = this.props;

    let size = 'tiny';
    let priceCategoryStyle = { width: '100%' };
    if (prices.length === 2) {
      size = 'small';
      priceCategoryStyle.width = '50%';
    } else if (prices.length > 2) {
      size = 'medium';
      priceCategoryStyle.width = '33.333333333%';
    }

    return (
      <ModalDialog
        {...modalProps}
        hideModal={hideModal}
        size={size}
        titleIntl={messages.priceModalTitle}
      >
        <div styleName="modal-prices">
          <div styleName="modal-prices__prices">
            {prices.map(priceCategory => (
              <div
                key={priceCategory.key}
                styleName="prices-modal__price-category"
                style={priceCategoryStyle}
              >
                <span styleName="prices-modal__price-category__title">
                  {priceCategory.title ? (
                    priceCategory.title
                  ) : (
                    <FormattedMessage {...messages.generic} />
                  )}
                </span>
                {priceCategory.pricesArr.map(price => (
                  <div
                    key={price.id}
                    styleName="prices-modal__price-category__row"
                  >
                    <span styleName="prices-modal__price-category__row__price">
                      <FormattedPrice
                        currencyCode={price.currency}
                        value={price.amount}
                      />
                    </span>
                    <span styleName="prices-modal__price-category__row__desc">
                      {'/ '}
                      <FormattedMessage {...price.perIntl} />
                    </span>
                  </div>
                ))}
              </div>
            ))}
          </div>

          <Button type="success" onClick={hideModal}>
            <FormattedMessage {...actionsMessages.closeText} />
          </Button>
        </div>
      </ModalDialog>
    );
  }
}

PricesModal.propTypes = propTypes;

export default PricesModal;
