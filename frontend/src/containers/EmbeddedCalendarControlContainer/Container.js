/**
 *
 * EmbeddedCalendarControlContainer
 */

import React from 'react';
import { connect } from 'react-redux';

import EmbeddedCalendarControl from 'components/EmbeddedCalendarControl';
import { organiserActions } from 'services/api/actions';
import { actions as modalActions } from 'containers/ModalProvider';
import CreateCalendarModal from 'components/EmbeddedCalendarControl/CreateCalendarModal';
import MyCalendarModal from 'components/EmbeddedCalendarControl/MyCalendarModal';
import * as actions from './actions';
import { makeSelectCalendarStatusById } from './selectors';

function mapStateToProps(state, props) {
  return {
    calendarActivated: makeSelectCalendarStatusById()(state, props),
  };
}

function mapDispatchToProps(dispatch) {
  return {
    showCreateCalendarModal: (onCreateCalendar, onChangeCalendarStatus) =>
      dispatch(
        modalActions.showModal({
          component: CreateCalendarModal,
          onCreateCalendar,
          onChangeCalendarStatus,
        }),
      ),
    showMyCalendarModal: (
      initialData,
      onChangeCalendarStatus,
      onReadCalendar,
    ) =>
      dispatch(
        modalActions.showModal({
          component: MyCalendarModal,
          initialData,
          onChangeCalendarStatus,
          onReadCalendar,
        }),
      ),
    createEmbeddedCalendar: organiserId =>
      dispatch(organiserActions.createEmbeddedCalendar(organiserId)),
    readEmbeddedCalendar: organiserId =>
      dispatch(organiserActions.readEmbeddedCalendar(organiserId)),
    enableEmbeddedCalendar: organiserId =>
      dispatch(organiserActions.enableEmbeddedCalendar(organiserId)),
    disableEmbeddedCalendar: organiserId =>
      dispatch(organiserActions.disableEmbeddedCalendar(organiserId)),
    changeCalendarStateStatus: statusObj =>
      dispatch(actions.changeCalendarStatus(statusObj)),
  };
}

export default connect(mapStateToProps, mapDispatchToProps)(
  EmbeddedCalendarControl,
);
