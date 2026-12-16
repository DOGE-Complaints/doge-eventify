/**
 * EventsViewMapListSwitcher
 */

import React from 'react';
import PropTypes from 'prop-types';
import { FormattedMessage } from 'react-intl';
import { connect } from 'react-redux';
import { createStructuredSelector } from 'reselect';
import cx from 'classnames';

import { words } from 'commonMessages';
import { changeViewMode } from 'containers/EventsView/actions';
import { makeSelectViewMode } from 'containers/EventsView/selectors';
import MapIcon from '-!svg-react-loader?name=MapIcon!./icons/MapIcon.react.svg';
import ListIcon from '-!svg-react-loader?name=ListIcon!./icons/ListIcon.react.svg';
import './styles.scss';

const List = () => (
  <span styleName="list">
    <ListIcon />

    <span styleName="title">
      <FormattedMessage {...words.list} />
    </span>
  </span>
);

const Map = () => (
  <span styleName="map">
    <MapIcon />

    <span styleName="title">
      <FormattedMessage {...words.map} />
    </span>
  </span>
);

function EventsViewMapListSwitcher({
  onChange,
  currentMode,
  className,
  style,
}) {
  const isList = currentMode === 'list';
  const styleName = cx('btn', {
    'btn--list': !isList,
    'btn--map': isList,
  });
  const onClick = e => {
    e.preventDefault();

    const newMode = isList ? 'map' : 'list';
    onChange(newMode);
  };

  return (
    <button
      type="button"
      styleName={styleName}
      className={className}
      style={style}
      onClick={onClick}
    >
      <List />
      <Map />
    </button>
  );
}

EventsViewMapListSwitcher.propTypes = {
  onChange: PropTypes.func.isRequired,

  currentMode: PropTypes.oneOf(['map', 'list']),
  className: PropTypes.string,
  style: PropTypes.object,
};

EventsViewMapListSwitcher.defaultProps = {
  currentMode: 'list',
  className: null,
  style: null,
};

export default connect(
  createStructuredSelector({
    currentMode: makeSelectViewMode(),
  }),
  dispatch => ({
    onChange: newMode => dispatch(changeViewMode(newMode)),
  }),
)(EventsViewMapListSwitcher);
