/**
 * CalendarDay
 */

import PropTypes from 'prop-types';

import React from 'react';
import momentPropTypes from 'react-moment-proptypes';
import _ from 'lodash';
import { Overlay } from 'react-overlays';
import cx from 'classnames';

import Balloon from 'components/EventsViewMap/Balloon';
import './styles.scss';

const propTypes = {
  day: momentPropTypes.momentObj.isRequired,
  formatColorMap: PropTypes.object.isRequired,

  events: PropTypes.array,
  disabled: PropTypes.bool,
  isEmbedded: PropTypes.bool,
};

const defaultProps = {
  events: {},
  disabled: false,
  isEmbedded: false,
};

class CalendarDay extends React.PureComponent {
  constructor(props) {
    super(props);

    this.state = {
      showBalloon: false,
    };
  }

  getDayElement = () => this.day;

  handleClick = e => {
    if (e.target === this.day) {
      this.setState({
        showBalloon: !this.state.showBalloon,
      });
    }
  };

  hideBalloon = () => {
    if (_.isEmpty(this.props.events)) return;

    this.setState({
      showBalloon: false,
    });
  };

  refDay = day => {
    this.day = day;
  };

  render() {
    const { day, formatColorMap, events, disabled, isEmbedded } = this.props;
    const { showBalloon } = this.state;
    const formats = _.uniq(_.map(events, 'formatId'));
    const styleName = cx('mobile-month__day', {
      'mobile-month__day--disabled': disabled,
    });

    return (
      <span
        styleName={styleName}
        ref={this.refDay}
        onClick={this.handleClick}
        role="link"
        tabIndex={0}
      >
        {day.format('D')}

        {!_.isEmpty(events) && (
          <span styleName="mobile-labels">
            {formats.map(format => {
              const color = _.get(formatColorMap, format, 'green');
              return (
                <span
                  key={format}
                  styleName={`mobile-labels__item mobile-labels__item--${
                    color
                  }`}
                />
              );
            })}
          </span>
        )}

        {!_.isEmpty(events) && (
          <Overlay
            placement="top"
            target={this.getDayElement}
            show={showBalloon}
            onHide={this.hideBalloon}
            rootClose
          >
            {showBalloon && (
              <Balloon instances={events} openInNewTab={!isEmbedded} />
            )}
          </Overlay>
        )}
      </span>
    );
  }
}

CalendarDay.propTypes = propTypes;
CalendarDay.defaultProps = defaultProps;

export default CalendarDay;
