import React from 'react';
import PropTypes from 'prop-types';
import { connect } from 'react-redux';
import { createSelector, createStructuredSelector } from 'reselect';
import cx from 'classnames';
import _ from 'lodash';

import { routerActions } from 'core/router';
import {
  makeSelectIsAuthenticated,
  makeSelectUserOrganisersIds,
} from 'services/api/selectors';
import Icon from 'components/Icon';
import Link from 'containers/Link';
import './styles.scss';

function EditEventButton({
  show,
  eventId,
  className,
  asButton,
  push,
  disabled,
}) {
  if (!show) return null;

  const editLink = `/edit-event/${eventId}`;
  const Component = asButton ? 'button' : Link;
  let props = {};
  if (asButton) {
    props = {
      type: 'button',
      onClick: e => {
        e.preventDefault();
        e.stopPropagation();
        push(editLink);
        return false;
      },
      disabled,
    };
  } else {
    props = {
      to: editLink,
      disabled,
    };
  }

  const styleName = cx('link', {
    'link--disabled': disabled,
  });

  return (
    <Component {...props} styleName={styleName} className={className}>
      <Icon name="pen" fontSize="16px" color="inherit" />
    </Component>
  );
}

/* eslint-disable react/no-unused-prop-types */
EditEventButton.propTypes = {
  eventId: PropTypes.number.isRequired,
  organiserId: PropTypes.number.isRequired,
  push: PropTypes.func.isRequired,

  show: PropTypes.bool,
  className: PropTypes.string,
  asButton: PropTypes.bool,
  disabled: PropTypes.bool,
};

EditEventButton.defaultProps = {
  show: false,
  className: '',
  asButton: false,
  disabled: false,
};

const eventOrganiserIdSelector = (state, props) => props.organiserId;
const showButtonSelector = createSelector(
  eventOrganiserIdSelector,
  makeSelectIsAuthenticated(),
  makeSelectUserOrganisersIds(),
  (eventOrganiserId, isAuthenticated, userOrganisersIds) => {
    if (!isAuthenticated) return false;

    return _.includes(userOrganisersIds, eventOrganiserId);
  },
);

export default connect(
  createStructuredSelector({
    show: showButtonSelector,
  }),
  dispatch => ({
    push: (...args) => dispatch(routerActions.push(...args)),
  }),
)(EditEventButton);
