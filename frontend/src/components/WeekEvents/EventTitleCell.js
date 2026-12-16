/**
 * WeekEventsEventTitleCell
 */

import PropTypes from 'prop-types';

import React from 'react';
import { Overlay } from 'react-overlays';
import _ from 'lodash';

import withFormats from 'containers/Formats';
import Card from 'components/EventCard/PlainCard';
import Translate from 'containers/Translate';
import Balloon from './Balloon';
import './styles.scss';

const propTypes = {
  event: PropTypes.array.isRequired,

  formats: PropTypes.arrayOf(PropTypes.object),
  isEmbedded: PropTypes.bool,
  containerElement: PropTypes.node,
};

const defaultProps = {
  formats: [],
  isEmbedded: false,
  containerElement: null,
};

class WeekEventsEventTitleCell extends React.PureComponent {
  constructor(props) {
    super(props);

    this.state = {
      showBalloon: false,
    };
  }

  refContainer = container => {
    this.containerElement = container;
  };

  refBalloon = balloon => {
    this.balloonElement = balloon;
  };

  getContainerElement = () => this.containerElement;

  handleClick = e => {
    this.setState({ showBalloon: true });
  };

  handleClose = () => {
    this.setState({
      showBalloon: false,
    });
  };

  renderTitle = () => {
    const { event, formats } = this.props;
    const firstInstance = event[0];
    const format = _.find(formats, ['id', firstInstance.formatId]);

    return (
      <div>
        <Translate value={firstInstance.title} />
        <br />
        <span styleName="column-left--type">
          <Translate value={format.title} />
        </span>
      </div>
    );
  };

  renderBalloonContent = () => {
    const { event, isEmbedded } = this.props;
    const onSaveEvent = () => {};

    return (
      <Card
        {...event[0]}
        prices={_.map(_.get(event, '0.prices'))}
        onSaveEvent={onSaveEvent}
        extended
        withoutBounds
        openInNewTab={!isEmbedded}
        withoutInstanceInfo
        isEmbedded={isEmbedded}
      />
    );
  };

  render() {
    const { isEmbedded, containerElement } = this.props;
    const { showBalloon } = this.state;
    const target = isEmbedded ? containerElement : this.getContainerElement;

    return (
      <div
        styleName="column-left"
        ref={this.refContainer}
        onClick={this.handleClick}
      >
        {this.renderTitle()}

        <Overlay show={showBalloon} placement="top" target={target}>
          {showBalloon && (
            <Balloon
              refElement={this.refBalloon}
              placement="top"
              fixedWidth
              onClose={this.handleClose}
              centered={isEmbedded}
              withCross={isEmbedded}
            >
              {this.renderBalloonContent()}
            </Balloon>
          )}
        </Overlay>
      </div>
    );
  }
}

WeekEventsEventTitleCell.propTypes = propTypes;
WeekEventsEventTitleCell.defaultProps = defaultProps;

export default withFormats(WeekEventsEventTitleCell);
