/**
 * CreateCalendarModal
 */

import PropTypes from 'prop-types';
import React from 'react';
import { connect } from 'react-redux';
import { FormattedMessage } from 'react-intl';
import moment from 'moment';
import _ from 'lodash';

import EvtConfig from 'core/evt-config';
import { addNotification } from 'core/notifications';
import ModalDialog from 'components/ModalDialog';
import FirstStage from './FirstStage';
import SecondStage from './SecondStage';
import { getFacebookLink } from './utils';
import messages from './messages';
import './styles.scss';

const propTypes = {
  hideModal: PropTypes.func.isRequired,
  notify: PropTypes.func.isRequired,
  onCreateCalendar: PropTypes.func.isRequired,
  onChangeCalendarStatus: PropTypes.func.isRequired,

  style: PropTypes.object,
};

const defaultProps = {
  style: null,
};

class CreateCalendarModal extends React.PureComponent {
  constructor(props) {
    super(props);

    this.state = {
      isNotCreated: true,
      calendarData: {},
    };
  }

  handleCopyToClipboard = () => {
    this.props.notify({
      status: 'success',
      message: <FormattedMessage {...messages.linkCopiedNotification} />,
      dismissible: true,
      dismissAfter: 3000,
    });
  };

  handleCreateCalendar = () => {
    this.props.onCreateCalendar().then(payload => {
      this.setState({
        isNotCreated: false,
        calendarData: payload,
      });
    });
  };

  handleChangeCalendarStatus = status => {
    this.props.onChangeCalendarStatus(status).then(resp => {
      this.setState({
        calendarData: resp.payload,
      });
    });
  };

  render() {
    const { hideModal, style } = this.props;
    const { isNotCreated, calendarData } = this.state;
    const { id, organiserId, enabled } = calendarData;
    const date = moment().format('DD/MM/YYYY');
    const link =
      isNotCreated || `${EvtConfig.stage.origin}/organiser-calendar/${id}`;
    const facebookLink = getFacebookLink(id, organiserId);

    return (
      <ModalDialog
        hideModal={hideModal}
        size="medium"
        titleIntl={messages.embeddedCalendar}
        theme="light"
        style={style}
      >
        {isNotCreated ? (
          <FirstStage
            onCreate={this.handleCreateCalendar}
            hideModal={hideModal}
          />
        ) : (
          <SecondStage
            onChangeStatus={this.handleChangeCalendarStatus}
            onCopy={this.handleCopyToClipboard}
            hideModal={hideModal}
            enabled={enabled}
            link={link}
            date={date}
            facebookLink={facebookLink}
          />
        )}
      </ModalDialog>
    );
  }
}

CreateCalendarModal.propTypes = propTypes;
CreateCalendarModal.defaultProps = defaultProps;

function mapDispatchToProps(dispatch) {
  return {
    notify: notification => dispatch(addNotification(notification)),
  };
}

export default connect(null, mapDispatchToProps)(CreateCalendarModal);
