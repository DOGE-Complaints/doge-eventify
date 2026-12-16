import React from 'react';
import PropTypes from 'prop-types';
import { withTranslate, getTranslateKey } from 'containers/Translate';
import { connect } from 'react-redux';
import moment from 'moment';
import { createSelector } from 'reselect';
import _ from 'lodash';

import EvtConfig from 'core/evt-config';
import { actions as modalActions } from 'containers/ModalProvider';
import {
  makeSelectUserLanguages,
  makeSelectEvent,
} from 'services/api/selectors';
import { makeSelectLocale } from 'services/intl';
import ExportToCalendarModal from './Modal';

const propTypes = {
  translate: PropTypes.func.isRequired,
  showExportToCalendarModal: PropTypes.func.isRequired,
  children: PropTypes.node.isRequired,
  language: PropTypes.array.isRequired,
  component: PropTypes.oneOfType([PropTypes.string, PropTypes.func]),
  className: PropTypes.string,
  style: PropTypes.object,
  event: PropTypes.object,
  description: PropTypes.object,
};

const defaultProps = {
  component: 'button',
  className: null,
  style: null,
  event: {},
  description: {},
};

class ExportToCalendarButton extends React.PureComponent {
  handleButtonClick = e => {
    e.preventDefault();

    this.props.showExportToCalendarModal(
      this.createIcalDownloadLink,
      this.createGoogleCalendarLink,
    );
  };

  createIcalDownloadLink = () => {
    const { eventId, eventInstanceId, date, title } = this.props.event;
    const locale = getTranslateKey(title, this.props.language);

    return `${EvtConfig.stage.apiRootUrl}/events/${eventId}/${
      eventInstanceId
    }/${date}/ical?locale=${locale}`;
  };

  createGoogleCalendarLink = () => {
    const event = this.props.event;

    if (event.description) {
      this.generateGoogleCalendarLink(event);
    } else {
      const description = this.props.description;
      const composedEvent = { ...event, description };

      this.generateGoogleCalendarLink(composedEvent);
    }
  };

  generateGoogleCalendarLink = event => {
    const { title, address, date, startsAt, duration, description } = event;
    const fullDate = moment(`${date} ${startsAt}`, 'YYYY-MM-DD HH:mm:ss').utc();
    const startDate = fullDate.format('YYYYMMDDTHHmmss');
    const endDate = duration
      ? fullDate.add(duration, 'm').format('YYYYMMDDTHHmmss')
      : '';
    const titleTranslation = this.props.translate(title);
    const descriptionTranslation = this.props.translate(description);

    const googleCalendarLink = `http://www.google.com/calendar/event?action=TEMPLATE&dates=${
      startDate
    }Z%2F${endDate}Z&text=${titleTranslation}&location=${address}&details=${
      descriptionTranslation
    }`;

    window.open(
      googleCalendarLink,
      'googleCalendar',
      'menubar=0, location=0, toolbar=0, status=0',
    );
  };

  render() {
    const { children, className, style, component: Component } = this.props;

    const componentProps = {
      children,
      className,
      style,
      onClick: this.handleButtonClick,
    };

    return null; //return <Component {...componentProps} />;
  }
}

ExportToCalendarButton.propTypes = propTypes;
ExportToCalendarButton.defaultProps = defaultProps;

const languageSelector = createSelector(
  makeSelectLocale(),
  makeSelectUserLanguages(),
  (interfaceLang, userLangs) => _.uniq([interfaceLang, ...userLangs]),
);

const eventIdSelector = (state, props) => _.get(props, ['event', 'eventId']);

const eventSelector = (state, props) => {
  const eventId = eventIdSelector(state, props);
  return makeSelectEvent(eventId)(state);
};

const descriptionSelector = createSelector(eventSelector, event =>
  _.get(event, 'description', null),
);

function mapStateToProps(state, props) {
  return {
    language: languageSelector(state),
    description: descriptionSelector(state, props),
  };
}

function mapDispatchToProps(dispatch) {
  return {
    showExportToCalendarModal: (
      createIcalDownloadLink,
      createGoogleCalendarLink,
    ) =>
      dispatch(
        modalActions.showModal({
          component: ExportToCalendarModal,
          createGoogleCalendarLink,
          createIcalDownloadLink,
        }),
      ),
  };
}

export default connect(mapStateToProps, mapDispatchToProps)(
  withTranslate(ExportToCalendarButton),
);
