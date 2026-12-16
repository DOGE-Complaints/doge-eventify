/**
 * CalendarDay
 */

import PropTypes from 'prop-types';

import React from 'react';
import momentPropTypes from 'react-moment-proptypes';
import cx from 'classnames';
import _ from 'lodash';
import shortId from 'shortid';

import Label from './Label';
import './styles.scss';

const propTypes = {
  day: momentPropTypes.momentObj.isRequired,
  formatColorMap: PropTypes.object.isRequired,

  events: PropTypes.object,
  selected: PropTypes.bool,
  disabled: PropTypes.bool,
  event: PropTypes.object,
  isEmbedded: PropTypes.bool,
  containerElement: PropTypes.func,
};

const defaultProps = {
  events: {},
  selected: false,
  disabled: false,
  event: null,
  isEmbedded: false,
  containerElement: null,
};

class CalendarDay extends React.PureComponent {
  render() {
    const {
      day,
      selected,
      disabled,
      events,
      formatColorMap,
      event,
      isEmbedded,
      containerElement,
    } = this.props;
    const styleNames = cx('day', {
      'day--selected': selected,
      'day--disabled': disabled,
    });
    const numberStyle = cx('day__number', {
      'day__number--disabled': disabled,
    });
    const dayEvents = _.get(events, day.format('YYYY-MM-DD'), []);
    const hasEvents = !_.isEmpty(dayEvents);
    const eventsByFormat = _.groupBy(dayEvents, event =>
      _.get(event, 'formatId'),
    );
    let formats = _.uniq(_.map(dayEvents, 'formatId'));
    if (formats.length > 3) {
      const firstTwo = _.take(formats, 2);
      const thirdAsArray = _.drop(formats, 2);

      formats = [thirdAsArray, ...firstTwo];
    }

    return (
      <div styleName={styleNames}>
        <div styleName={numberStyle}>{day.format('D')}</div>
        <div styleName="day__content">
          {hasEvents &&
            formats.map(format => {
              let groupedEvents;
              let color;
              if (_.isArray(format)) {
                groupedEvents = _.flatMap(
                  format,
                  format => eventsByFormat[format],
                );
                color = _.get(formatColorMap, format[0], 'green');
              } else {
                groupedEvents = eventsByFormat[format];
                color = _.get(formatColorMap, format, 'green');
              }

              return (
                <Label
                  key={shortId.generate()}
                  color={color}
                  format={format}
                  events={groupedEvents}
                  event={event}
                  isEmbedded={isEmbedded}
                  containerElement={containerElement}
                />
              );
            })}
        </div>
      </div>
    );
  }
}

CalendarDay.propTypes = propTypes;
CalendarDay.defaultProps = defaultProps;

export default CalendarDay;
