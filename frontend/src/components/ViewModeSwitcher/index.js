/**
 * ViewModeSwitcher
 */

import React from 'react';
import PropTypes from 'prop-types';
import { FormattedMessage } from 'react-intl';
import cx from 'classnames';
import _ from 'lodash';

import { actionsMessages, words, dateTime } from 'commonMessages';
import Heading from 'components/Heading';
import AddEventButton from 'components/AddEventButton';
import OrganiserFollowButton from 'containers/OrganiserFollowButton';
import styles from './styles.scss';

const propTypes = {
  onChange: PropTypes.func.isRequired,

  currentMode: PropTypes.oneOf(['week', 'month', 'list']),
  withHeading: PropTypes.bool,
  headingProps: PropTypes.object,
  withSubscribeControl: PropTypes.bool,
  controlProps: PropTypes.object,
  style: PropTypes.object,
  className: PropTypes.string,
  withoutWeek: PropTypes.bool,
  showAddEvent: PropTypes.bool,
};

const defaultProps = {
  currentMode: 'month',
  withHeading: false,
  headingProps: null,
  withSubscribeControl: false,
  controlProps: null,
  style: null,
  className: null,
  withoutWeek: false,
  showAddEvent: false,
};

const defaultHeadingProps = {
  level: 2,
  color: 'purple',
  weight: 'regular',
  className: styles.heading,
  uppercase: true,
  children: <FormattedMessage {...words.events} />,
};

export class ViewModeSwitcher extends React.PureComponent {
  handleButtonClick = e => {
    e.preventDefault();

    this.props.onChange(e.currentTarget.value);
  };

  renderControls() {
    const { showAddEvent, withSubscribeControl, controlProps } = this.props;
    const organiserId = _.get(controlProps, 'organiserId');
    const organiserTitle =
      withSubscribeControl && _.get(controlProps, 'organiserTitle');

    if (showAddEvent) {
      return <AddEventButton styleName="add-event" organiserId={organiserId} />;
    } else if (withSubscribeControl) {
      return (
        <div styleName="subscribe-control">
          <OrganiserFollowButton
            organiserId={organiserId}
            organiserTitle={organiserTitle}
            message={actionsMessages.subscribeToEvents}
            activeMessage={actionsMessages.unsubscribe}
            onlySubscribeText
          />
        </div>
      );
    }

    return null;
  }

  render() {
    const {
      withHeading,
      headingProps,
      currentMode,
      style,
      className,
      withoutWeek,
    } = this.props;

    const containerStyleName = cx({
      container: withHeading,
    });

    const weekTogglerStyleName = cx('toggler', {
      'toggler--active': currentMode === 'week',
    });

    const monthTogglerStyleName = cx('toggler', {
      'toggler--active': currentMode === 'month',
    });

    const listTogglerStyleName = cx('toggler', {
      'toggler--active': currentMode === 'list',
    });

    const finalHeadingProps = withHeading
      ? _.merge(headingProps, defaultHeadingProps)
      : null;

    return (
      <div className={className} styleName={containerStyleName} style={style}>
        {withHeading && <Heading {...finalHeadingProps} />}

        <div styleName="togglers">
          {this.renderControls()}
          {withoutWeek || (
            <button
              type="button"
              styleName={weekTogglerStyleName}
              value="week"
              onClick={this.handleButtonClick}
            >
              <div styleName="toggler__label">
                <FormattedMessage {...dateTime.week} />
              </div>
            </button>
          )}

          <button
            type="button"
            styleName={monthTogglerStyleName}
            value="month"
            onClick={this.handleButtonClick}
          >
            <div styleName="toggler__label">
              <FormattedMessage {...dateTime.month} />
            </div>
          </button>

          <button
            type="button"
            styleName={listTogglerStyleName}
            value="list"
            onClick={this.handleButtonClick}
          >
            <div styleName="toggler__label">
              <FormattedMessage {...words.list} />
            </div>
          </button>
        </div>
      </div>
    );
  }
}

ViewModeSwitcher.propTypes = propTypes;
ViewModeSwitcher.defaultProps = defaultProps;

export default ViewModeSwitcher;
