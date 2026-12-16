/**
 * CalendarNav
 */

import PropTypes from 'prop-types';

import React from 'react';
import momentPropTypes from 'react-moment-proptypes';
import moment from 'moment';
import _ from 'lodash';
import cx from 'classnames';

import Icon from 'components/Icon';
import './styles.scss';

const propTypes = {
  currentMonth: momentPropTypes.momentObj.isRequired,
  onClickMonth: PropTypes.func.isRequired,

  countMonthToShow: PropTypes.number,
};

const defaultProps = {
  countMonthToShow: 3,
};

class CalendarNav extends React.PureComponent {
  constructor(props) {
    super(props);

    this.state = {
      currentPage: 0,
    };
  }

  UNSAFE_componentWillReceiveProps(nextProps) {
    const nextCurrentMonth = nextProps.currentMonth.startOf('month');
    const now = moment().startOf('month');
    const monthIndex = nextCurrentMonth.diff(now, 'months') - 1;

    this.setState({
      currentPage: monthIndex,
    });
  }

  getMonthOfCurrentPage = () => {
    const { countMonthToShow } = this.props;
    const { currentPage } = this.state;
    const now = moment().startOf('month');
    const startIndex = currentPage;
    const endIndex = currentPage + countMonthToShow;

    return _.range(startIndex, endIndex).map(index =>
      now.clone().add(index, 'months'),
    );
  };

  goToPrevPage = () => {
    this.setState({
      currentPage: this.state.currentPage - 1,
    });
  };

  goToNextPage = () => {
    this.setState({
      currentPage: this.state.currentPage + 1,
    });
  };

  handleClickMonth = e => {
    const { onClickMonth } = this.props;
    if (_.isFunction(onClickMonth)) {
      onClickMonth(e.target.value);
    }
  };

  render() {
    const { currentMonth } = this.props;
    const { currentPage } = this.state;
    const currentPageMonths = this.getMonthOfCurrentPage();
    const prevArrowStyleName = cx('nav__arrow', {
      'nav__arrow--disabled': currentPage === 0,
    });
    return (
      <div styleName="nav">
        <button
          type="button"
          styleName={prevArrowStyleName}
          onClick={this.goToPrevPage}
        >
          <Icon name="arrow-left" fontSize="inherit" />
        </button>

        <div styleName="nav__months">
          {currentPageMonths.map(date => {
            const isCurrentMonth = date.isSame(currentMonth, 'month');
            const styleName = cx('nav__months__item', {
              'nav__months__item--current': isCurrentMonth,
            });
            const dateString = date.toString();
            return (
              <button
                type="button"
                key={dateString}
                value={dateString}
                styleName={styleName}
                onClick={this.handleClickMonth}
                disabled={isCurrentMonth}
              >
                {date.format('MMMM YYYY')}
              </button>
            );
          })}
        </div>

        <button
          type="button"
          styleName="nav__arrow"
          onClick={this.goToNextPage}
        >
          <Icon name="arrow-right" fontSize="inherit" />
        </button>
      </div>
    );
  }
}

CalendarNav.propTypes = propTypes;
CalendarNav.defaultProps = defaultProps;

export default CalendarNav;
