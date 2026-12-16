/**
 * EventInstanceSimpleCard
 */

import React from 'react';
import PropTypes from 'prop-types';
import _ from 'lodash';

import timeRangeByStartAndDuration from 'utils/timeRangeByStartAndDuration';
import EditEventButton from 'components/EditEventButton';
import Icon from 'components/Icon';
import Translate from 'containers/Translate';
import './simple.scss';

const propTypes = {
  instances: PropTypes.array.isRequired,
  onClose: PropTypes.func.isRequired,
};

const defaultProps = {};

function EventInstanceSimpleCard({ instances, onClose }) {
  const firstInstance = instances[0];
  const { eventId, organiserId } = firstInstance;
  const instancesGroupedByLocation = _.groupBy(instances, 'locationId');

  return (
    <div styleName="container">
      <button
        className="ei-icon ei-cross-bold"
        styleName="cross"
        onClick={onClose}
        type="button"
      />
      <div styleName="title">
        <Translate value={firstInstance.title} />
      </div>
      {_.map(instancesGroupedByLocation, (instancesByLocation, id) => {
        const address = instancesByLocation[0].address;
        return (
          <div key={id} styleName="location">
            <div styleName="address">
              <Icon
                name="pin"
                styleName="location-icon"
                fontSize="16px"
                color="green"
              />
              <span>{address}</span>
            </div>
            {instancesByLocation.map(instance => {
              const eventTime = timeRangeByStartAndDuration(
                instance.startsAt,
                instance.duration,
              );
              return (
                <div key={`${instance.eventInstanceId}`} styleName="time">
                  {eventTime}
                </div>
              );
            })}
          </div>
        );
      })}
      <EditEventButton
        eventId={eventId}
        organiserId={organiserId}
        styleName="edit-link"
      />
    </div>
  );
}

EventInstanceSimpleCard.propTypes = propTypes;
EventInstanceSimpleCard.defaultProps = defaultProps;

export default EventInstanceSimpleCard;
