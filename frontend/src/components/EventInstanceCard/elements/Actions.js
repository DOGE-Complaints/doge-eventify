import React from 'react';
import PropTypes from 'prop-types';

import Icon from 'components/Icon';
import { ExportToCalendarButton } from 'components/ExportToCalendar';
import styles from './styles.scss';

function Actions({ event, onSaveEventClick }) {
  const value = `${event.eventId}:${event.eventInstanceId}`;
  return (
    <div styleName="actions">
      <ExportToCalendarButton event={event}>
        <Icon
          source="fa"
          name={['far', 'calendar-plus']}
          fontSize="18px"
          color="green"
          containerClassName={styles.actions__btn}
        />
      </ExportToCalendarButton>
    </div>
  );
}

Actions.propTypes = {
  event: PropTypes.object.isRequired,
  onSaveEventClick: PropTypes.func.isRequired,
};

export default Actions;
