/**
 * FormattedPrice
 */

import PropTypes from 'prop-types';

import React from 'react';

import currency from 'constants/currency';
import './styles.scss';

const allCurrenciesCodes = currency.all().map(({ code }) => code);

const propTypes = {
  currencyCode: PropTypes.oneOf(allCurrenciesCodes).isRequired,
  value: PropTypes.oneOfType([PropTypes.string, PropTypes.number]).isRequired,
};

function FormattedPrice({ currencyCode, value }) {
  const { symbol, symbolOnLeft } = currency.findBy('code', currencyCode);
  return (
    <span>{symbolOnLeft ? `${symbol}${value}` : `${value} ${symbol}`}</span>
  );
}

FormattedPrice.propTypes = propTypes;

export default FormattedPrice;
