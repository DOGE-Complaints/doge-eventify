import React from 'react';
import PropTypes from 'prop-types';
import { FormattedMessage } from 'react-intl';
import _ from 'lodash';

import Icon from 'components/Icon';
import { actionsMessages } from 'commonMessages';
import messages from './messages';

import './styles.scss';

const propTypes = {
  organiserId: PropTypes.number.isRequired,
  showCreateCalendarModal: PropTypes.func.isRequired,
  showMyCalendarModal: PropTypes.func.isRequired,
  createEmbeddedCalendar: PropTypes.func.isRequired,
  readEmbeddedCalendar: PropTypes.func.isRequired,
  enableEmbeddedCalendar: PropTypes.func.isRequired,
  disableEmbeddedCalendar: PropTypes.func.isRequired,
  changeCalendarStateStatus: PropTypes.func.isRequired,

  calendarActivated: PropTypes.bool,
  showOnlyPrompt: PropTypes.bool,
  showOnlyControl: PropTypes.bool,
};

const defaultProps = {
  calendarActivated: null,
  showOnlyPrompt: false,
  showOnlyControl: false,
};

class EmbeddedCalendarControl extends React.PureComponent {
  UNSAFE_componentWillMount() {
    this.handleReadEmbeddedCalendar(this.props.organiserId);
  }

  UNSAFE_componentWillReceiveProps(nextProps) {
    if (nextProps.organiserId !== this.props.organiserId) {
      this.handleReadEmbeddedCalendar(nextProps.organiserId);
    }
  }

  showCreateCalendarModal = () => {
    this.props.showCreateCalendarModal(
      this.handleCreateCalendar,
      this.handleChangeCalendarStatus,
    );
  };

  showMyCalendarModal = () => {
    this.props.readEmbeddedCalendar(this.props.organiserId).then(resp => {
      this.props.showMyCalendarModal(
        resp.payload,
        this.handleChangeCalendarStatus,
        this.handleReadCalendar,
      );
    });
  };

  handleReadEmbeddedCalendar = organiserId => {
    this.props.readEmbeddedCalendar(organiserId).then(resp => {
      if (!resp.error) {
        this.props.changeCalendarStateStatus({ [organiserId]: true });
      } else {
        this.props.changeCalendarStateStatus({ [organiserId]: false });
      }
    });
  };

  handleCreateCalendar = () => {
    const { organiserId } = this.props;

    return this.props.createEmbeddedCalendar(organiserId).then(resp => {
      this.props.changeCalendarStateStatus({ [organiserId]: true });

      return resp.payload;
    });
  };

  handleReadCalendar = () =>
    this.props.readEmbeddedCalendar(this.props.organiserId);

  handleChangeCalendarStatus = status => {
    const {
      organiserId,
      enableEmbeddedCalendar,
      disableEmbeddedCalendar,
    } = this.props;

    switch (status) {
      case 'enable':
        return enableEmbeddedCalendar(organiserId);
      case 'disable':
        return disableEmbeddedCalendar(organiserId);
      default:
        return null;
    }
  };

  renderPrompt = () => (
    <div styleName="prompt-container">
      <Icon name="cal" color="purple" fontSize="16px" styleName="cal-icon" />
      <FormattedMessage {...messages.prompt} />{' '}
      <button
        styleName="learn-more-button"
        onClick={this.showCreateCalendarModal}
        type="button"
      >
        <FormattedMessage {...actionsMessages.learnMore} />
      </button>
    </div>
  );

  renderMyCalendar = () => (
    <button
      styleName="my-calendar-button"
      onClick={this.showMyCalendarModal}
      type="button"
    >
      <Icon name="cal" color="green" fontSize="16px" styleName="cal-icon" />
      <FormattedMessage {...messages.myCalendar} />
    </button>
  );

  render() {
    const { calendarActivated, showOnlyPrompt, showOnlyControl } = this.props;

    if (_.isNil(calendarActivated)) return null;

    if (showOnlyPrompt) {
      return calendarActivated ? null : this.renderPrompt();
    }
    if (showOnlyControl) {
      return calendarActivated ? this.renderMyCalendar() : null;
    }

    return calendarActivated ? this.renderMyCalendar() : this.renderPrompt();
  }
}

EmbeddedCalendarControl.propTypes = propTypes;
EmbeddedCalendarControl.defaultProps = defaultProps;

export default EmbeddedCalendarControl;
