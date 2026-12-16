import React from 'react';
import PropTypes from 'prop-types';
import { findDOMNode } from 'react-dom';
import { Overlay } from 'react-overlays';
import cx from 'classnames';
import axios from 'axios';
import _ from 'lodash';

import EvtConfig from 'core/evt-config';
import dataStates from 'constants/dataStates';

import Balloon from './Balloon';
import './styles.scss';

const propTypes = {
  points: PropTypes.arrayOf(PropTypes.object).isRequired,
  pushTo: PropTypes.func.isRequired,

  numPoints: PropTypes.number,
  balloonContainer: PropTypes.object,
};

const defaultProps = {
  numPoints: 0,
  balloonContainer: null,
};

const client = axios.create({
  baseURL: `${EvtConfig.stage.apiRootUrl}/locatedEventViews`,
  responseType: 'json',
  headers: {
    'Content-Type': 'application/json',
  },
});

class EventsViewMapMarker extends React.PureComponent {
  constructor(props) {
    super(props);

    this.state = {
      showBalloon: false,
      instances: [],
      dataState: dataStates.notAsked,
    };
  }

  getTargetOverlay = () => findDOMNode(this.marker);

  refMarker = marker => {
    this.marker = marker;
  };

  showBalloon = () => {
    const { points } = this.props;
    const { dataState } = this.state;

    if (dataState === dataStates.notAsked) {
      this.setState({
        showBalloon: true,
        dataState: dataStates.loading,
      });

      const filter = _.map(points, ({ instance }) => {
        return `(eventId:=:${instance.eventId},locationId:=:${
          instance.locationId
        })`;
      }).join('|');

      client.get('/', { params: { filter, limit: 0 } }).then(({ data }) => {
        this.setState({
          dataState: dataStates.loaded,
          instances: _.uniqBy(data, 'eventId'),
        });
      });
    } else {
      this.setState({
        showBalloon: true,
      });
    }
  };

  hideBalloon = () => {
    this.setState({
      showBalloon: false,
    });
  };

  render() {
    const { numPoints, pushTo, balloonContainer } = this.props;
    const { showBalloon, dataState, instances } = this.state;
    const styleName = cx('marker', {
      'marker--active': this.state.showBalloon,
    });

    return (
      <div styleName="marker-container">
        <button
          type="button"
          styleName={styleName}
          ref={this.refMarker}
          onClick={this.showBalloon}
        >
          {numPoints}
        </button>
        <Overlay
          placement="top"
          target={this.getTargetOverlay}
          container={balloonContainer}
          show={showBalloon}
          onHide={this.hideBalloon}
          rootClose
        >
          {showBalloon && (
            <Balloon
              pushTo={pushTo}
              instances={instances}
              showLoader={
                dataState === dataStates.loading ||
                dataState === dataStates.notAsked
              }
            />
          )}
        </Overlay>
      </div>
    );
  }
}

EventsViewMapMarker.propTypes = propTypes;
EventsViewMapMarker.defaultProps = defaultProps;

export default EventsViewMapMarker;
