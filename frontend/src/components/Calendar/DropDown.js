/**
 * CalendarDropDown
 */

import PropTypes from 'prop-types';

import React from 'react';
import { Button, Wrapper, Menu, MenuItem } from 'react-aria-menubutton';
import momentPropTypes from 'react-moment-proptypes';
import moment from 'moment';
import { FormattedMessage } from 'react-intl';
import _ from 'lodash';
import cx from 'classnames';
import shortId from 'shortid';

import Icon from 'components/Icon';
import Collapse from 'components/Collapse';
import { dateTime } from 'commonMessages';
import styles from './styles.scss';

const propTypes = {
  currentMonth: momentPropTypes.momentObj.isRequired,
  onClickMonth: PropTypes.func.isRequired,
};

const seasons = {
  winter: [12, 1, 2],
  spring: [3, 4, 5],
  summer: [6, 7, 8],
  autumn: [9, 10, 11],
};

const getMonthSeason = monthNumber =>
  _.findKey(seasons, monthsArray => monthsArray.includes(monthNumber));

class CalendarDropDown extends React.PureComponent {
  constructor(props) {
    super(props);

    this.state = {
      showDropdown: false,
    };
  }

  handleMenuToggle = ({ isOpen }) => {
    this.setState({
      showDropdown: isOpen,
    });
  };

  renderList = ({ isOpen }) => {
    const { currentMonth } = this.props;
    const now = moment();
    const months = _.range(12).map(index => now.clone().add(index, 'months'));
    const monthsBySeason = _.groupBy(months, m => {
      const monthNumber = m.month() + 1;
      const season = getMonthSeason(monthNumber);
      const year = monthNumber === 12 ? m.year() + 1 : m.year();
      return `${year}-${season}`;
    });
    const sortedMonthsByQuater = _.sortBy(monthsBySeason, group =>
      group[0].unix(),
    );
    const styleName = cx('dropdown', {
      'dropdown--open': isOpen,
    });
    return (
      <div styleName={styleName}>
        <Collapse isOpened={isOpen}>
          <div styleName="dropdown__list">
            {sortedMonthsByQuater.map(monthGroup => (
              <div key={shortId.generate()} styleName="dropdown__list__row">
                {monthGroup.map(month => {
                  const dateString = month.toString();
                  const isCurrent = month.isSame(currentMonth, 'month');
                  const itemStyleName = cx('dropdown__list__item', {
                    'dropdown__list__item--current': isCurrent,
                  });
                  return (
                    <MenuItem
                      key={dateString}
                      styleName={itemStyleName}
                      value={dateString}
                    >
                      {month.format("MMM'YY")}
                    </MenuItem>
                  );
                })}
              </div>
            ))}
          </div>
        </Collapse>
      </div>
    );
  };

  render() {
    const { onClickMonth } = this.props;
    const { showDropdown } = this.state;
    const wrapperStyleName = cx('wrapper', {
      'wrapper--dropdown-open': showDropdown,
    });
    return (
      <Wrapper
        styleName={wrapperStyleName}
        onSelection={onClickMonth}
        onMenuToggle={this.handleMenuToggle}
      >
        <Button styleName="toggler">
          <FormattedMessage {...dateTime.month} />
          <Icon
            name="arrow-down"
            fontSize="14px"
            containerClassName={styles.toggler__arrow}
          />
        </Button>

        <Menu>{this.renderList}</Menu>
      </Wrapper>
    );
  }
}

CalendarDropDown.propTypes = propTypes;

export default CalendarDropDown;
