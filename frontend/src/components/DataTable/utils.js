import _ from 'lodash';

import {
  CellStringRenderer,
  CellLinkRenderer,
  CellArrayRenderer,
} from './renderers';

function defaultSorting(a, b) {
  return a.toLowerCase() >= b.toLowerCase() ? 1 : -1;
}

function lengthSorting(a, b) {
  return a.length >= b.length ? 1 : -1;
}

function sortRows(data, columns, column, order, sortFunc) {
  function sortByColumn(a, b) {
    let sortVal = 0;
    const selector = columns[column].selector;
    const selectorIsFunction = _.isFunction(selector);

    const firstVal = selectorIsFunction ? selector(a) : _.get(a, selector);

    const secondVal = selectorIsFunction ? selector(b) : _.get(b, selector);

    if (sortFunc === 'default') sortVal = defaultSorting(firstVal, secondVal);
    if (sortFunc === 'length') sortVal = lengthSorting(firstVal, secondVal);

    if (order === 'desc') {
      sortVal *= -1;
    }

    return sortVal;
  }

  const getSortedData = () => {
    if (_.isFunction(sortFunc)) {
      return sortFunc(data, column, order);
    }
    return data.sort(sortByColumn);
  };

  const newData = getSortedData();

  return newData;
}

function getWrapper(renderer) {
  if (renderer === 'string') {
    return CellStringRenderer;
  } else if (renderer === 'CellArrayRenderer') {
    return CellArrayRenderer;
  } else if (renderer === 'CellLinkRenderer') {
    return CellLinkRenderer;
  }
  return null;
}

export { sortRows, getWrapper };
