import React from 'react';
import PropTypes from 'prop-types';
import _ from 'lodash';

import Checkbox from 'components/Checkbox';
import { statusValues } from '../constants';

import './styles.scss';

const StatusCheckboxes = ({ input, setTriggerCount }) => {
  const { value, onChange } = input;
  const parsedValue = _.isArray(value) ? value : [];
  const handleChange = e => {
    const targetVal = e.target.value;
    return e.target.checked
      ? onChange([targetVal])
      : onChange(_.without(parsedValue, targetVal));
  };
  setTriggerCount(parsedValue.length);
  return (
    <div>
      {Object.keys(statusValues).map(statusVal => {
        const checked = value.includes(statusVal);
        return (
          <div key={statusVal} styleName="checkbox-container">
            <Checkbox
              name={`${input.name}_${statusVal}`}
              labelIntl={statusValues[statusVal].label}
              checked={checked}
              value={statusVal}
              onChange={handleChange}
            />
          </div>
        );
      })}
    </div>
  );
};

StatusCheckboxes.propTypes = {
  input: PropTypes.object.isRequired,

  setTriggerCount: PropTypes.func,
};

StatusCheckboxes.defaultProps = {
  setTriggerCount: null,
};

const Paging = ({
  currentPage,
  limit,
  count,
  totalPages,
  totalItems,
  handlePagingButtonClick,
}) => {
  const zeroBasedPageIndex = currentPage - 1;
  const end = zeroBasedPageIndex * limit + count;
  const start = zeroBasedPageIndex * limit + 1;

  return (
    <div styleName="filter-header__cell paging">
      <div styleName="paging-numbers">
        {start}—{end} of {totalItems}
      </div>
      <div styleName="buttons-container">
        <button
          name="backwards"
          type="button"
          styleName="paging__button"
          disabled={currentPage === 1}
          value={'back'}
          onClick={handlePagingButtonClick}
        >
          {'<'}
        </button>
        <button
          name="forward"
          type="button"
          styleName="paging__button"
          disabled={currentPage === totalPages}
          value={'forward'}
          onClick={handlePagingButtonClick}
        >
          {'>'}
        </button>
      </div>
    </div>
  );
};

Paging.propTypes = {
  currentPage: PropTypes.number,
  limit: PropTypes.number,
  count: PropTypes.number,
  totalPages: PropTypes.number,
  totalItems: PropTypes.number,
  handlePagingButtonClick: PropTypes.func,
};

Paging.defaultProps = {
  currentPage: 0,
  limit: 0,
  count: 0,
  totalPages: 0,
  totalItems: 0,
  handlePagingButtonClick: null,
};

export { StatusCheckboxes, Paging };
