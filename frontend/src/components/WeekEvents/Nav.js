/**
 * WeekEventsNav
 */

import PropTypes from 'prop-types';

import React from 'react';
import momentPropTypes from 'react-moment-proptypes';
import moment from 'moment';
import _ from 'lodash';

import Icon from 'components/Icon';
import './styles.scss';

const propTypes = {
  currentWeek: momentPropTypes.momentObj.isRequired,
  onChangeWeek: PropTypes.func.isRequired,
};

class WeekEventsNav extends React.PureComponent {
  constructor(props) {
    super(props);

    this.state = {
      currentMonth: moment(),
    };
  }

  UNSAFE_componentWillReceiveProps(nextProps) {
    const nextCurrentMonth = moment(nextProps.currentWeek).startOf('month');
    const monthChanged = nextCurrentMonth !== this.state.currentMonth;

    if (monthChanged) {
      this.setState({
        currentMonth: nextCurrentMonth,
      });
    }
  }

  handlePrevButtonClick = () => {
    const { currentWeek, onChangeWeek } = this.props;
    const nextWeek = moment(currentWeek).subtract(1, 'week');

    onChangeWeek(nextWeek);
  };

  handleNextButtonClick = () => {
    const { currentWeek, onChangeWeek } = this.props;
    const nextWeek = moment(currentWeek).add(1, 'week');

    onChangeWeek(nextWeek);
  };

  render() {
    const { currentMonth } = this.state;
    const month = moment.months(currentMonth.month());
    const dateString = `${month} ${currentMonth.format('YYYY')}`;

    return (
      <div styleName="nav">
        <button
          type="button"
          styleName="nav__arrow"
          onClick={this.handlePrevButtonClick}
        >
          <Icon name="arrow-left" fontSize="18px" />
        </button>

        <span styleName="nav__month">{dateString}</span>

        <button
          type="button"
          styleName="nav__arrow"
          onClick={this.handleNextButtonClick}
        >
          <Icon name="arrow-right" fontSize="18px" />
        </button>
      </div>
    );
  }
}

WeekEventsNav.propTypes = propTypes;

export default WeekEventsNav;
