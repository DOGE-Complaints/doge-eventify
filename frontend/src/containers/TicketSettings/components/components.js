import React from 'react';
import PropTypes from 'prop-types';
import _ from 'lodash';
import { FormattedMessage } from 'react-intl';

import Link from 'containers/Link';
import SimpleTooltip from 'components/SimpleTooltip';
import Icon from 'components/Icon';
import Translate from 'containers/Translate';
import Checkbox from 'components/Checkbox';

import { statusValues } from './constants';
import messages from '../messages';
import './styles.scss';

function LocationRenderer({ value }) {
  const address = _.get(value, ['address', 'address'], '');
  const place = _.get(value, 'place');

  return (
    <div>
      <Link to="/" target="_blank">
        {place ? (
          <span>
            <Translate value={place.title} />
            {address}
          </span>
        ) : (
          address
        )}
      </Link>
    </div>
  );
}

LocationRenderer.propTypes = {
  value: PropTypes.object,
};

LocationRenderer.defaultProps = {
  value: {},
};

function CapacityRenderer({ value }) {
  const { capacity, freeSpots } = value;

  if (_.isNull(capacity)) return null;

  const ticketsSold = capacity - freeSpots;
  const fillStyle = { width: `${100 * ticketsSold / capacity}%` };

  return (
    <div styleName="capacity">
      <div styleName="capacity__bar">
        <div styleName="capacity__bar__fill" style={fillStyle} />
      </div>
      {`${ticketsSold}/${capacity}`}
    </div>
  );
}

CapacityRenderer.propTypes = {
  value: PropTypes.object,
};

CapacityRenderer.defaultProps = {
  value: {},
};

function RegistrationFormsRenderer({ value }) {
  return (
    <div>
      {value.form}
    </div>
  );
}

RegistrationFormsRenderer.propTypes = {
  value: PropTypes.object,
};

RegistrationFormsRenderer.defaultProps = {
  value: {},
};

class StatusRenderer extends React.Component {
  handleButtonClick = () => {
    const { value, onUpdate, updateTicketConfig } = this.props;
    const { id, status } = value;

    updateTicketConfig(id, { enabled: !status }).then(onUpdate);
  };

  render() {
    const { id, status } = this.props.value;
    const iconName = status ? 'pause' : 'check-circle';
    const message = status ? messages.bookingActive : messages.bookingPaused;

    return (
      <div styleName="status">
        <button
          onClick={this.handleButtonClick}
          type="button"
          data-tip
          data-for={String(id)}
        >
          <Icon name={iconName} color="green" fontSize="20px" />
        </button>
        <SimpleTooltip
          id={String(id)}
          className="organisers-tooltip"
          delayHide={500}
          type="light"
          border
          place="bottom"
        >
          <FormattedMessage {...message} />
        </SimpleTooltip>
      </div>
    );
  }
}

StatusRenderer.propTypes = {
  value: PropTypes.object,
  onUpdate: PropTypes.func,
  updateTicketConfig: PropTypes.func,
};

StatusRenderer.defaultProps = {
  value: {},
  onUpdate: null,
  updateTicketConfig: null,
};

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

export {
  LocationRenderer,
  CapacityRenderer,
  RegistrationFormsRenderer,
  StatusRenderer,
  StatusCheckboxes,
  Paging,
};
