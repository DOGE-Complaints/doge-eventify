/**
 * DateRangePickerPortal
 */

import PropTypes from 'prop-types';

import React from 'react';
import { FormattedMessage } from 'react-intl';
import moment from 'moment';
import { Modal } from 'react-overlays';
import _ from 'lodash';

import { Row, Col } from 'components/Grid';
import { actionsMessages, words } from 'commonMessages';
import DatePicker from './DatePicker';
import './stylesDateRangePickerPortal.scss';

class DateRangePickerPortal extends React.Component {
  constructor(props) {
    super(props);

    this.state = {
      showModalFrom: false,
      showModalTo: false,
    };
  }

  openModalFrom = e => {
    e.preventDefault();

    this.setState({
      showModalFrom: true,
      showModalTo: false,
    });
  };

  openModalTo = e => {
    e.preventDefault();

    this.setState({
      showModalFrom: false,
      showModalTo: true,
    });
  };

  closeModals = () => {
    this.setState({
      showModalFrom: false,
      showModalTo: false,
    });
  };

  clearFrom = () => {
    this.props.onChange({
      from: null,
      to: this.props.to,
    });
  };

  clearTo = () => {
    this.props.onChange({
      from: this.props.from,
      to: null,
    });
  };

  handleChange = newDays => {
    const { from, to, onChange } = this.props;
    const { showModalFrom } = this.state;
    const newValue = _.last(newDays);
    const newValues = showModalFrom
      ? { from: newValue, to }
      : { from, to: newValue };

    this.closeModals();

    onChange(newValues);
  };

  disabledDaysFrom = day => {
    const { to } = this.props;
    if (!to) return false;

    return moment(day).isSameOrAfter(to);
  };

  disabledDaysTo = day => {
    const { from } = this.props;
    if (!from) return false;

    return moment(day).isSameOrBefore(from);
  };

  render() {
    const {
      from,
      to,
      fromPlaceholderIntl,
      toPlaceholderIntl,
      ...rest
    } = this.props;

    const { showModalFrom, showModalTo } = this.state;
    const showModal = showModalFrom || showModalTo;
    const daysList = [showModalFrom ? from : to].filter(v => !_.isNil(v));
    const initialMonth = (showModalFrom ? from : to) || new Date();
    const datePickerProps = {
      ...rest,
      daysList,
    };
    const formattedFrom = from ? moment(from).format('DD/MM/YYYY') : null;
    const formattedTo = to ? moment(to).format('DD/MM/YYYY') : null;
    const modalStyle = {
      position: 'fixed',
      zIndex: 1040,
      top: 0,
      bottom: 0,
      left: 0,
      right: 0,
    };
    const backdropStyle = {
      ...modalStyle,
      zIndex: 'auto',
      backgroundColor: '#000',
      opacity: 0.2,
    };
    return (
      <div>
        <Row>
          <Col xs={6}>
            <button
              type="button"
              styleName="button"
              onClick={this.openModalFrom}
            >
              {formattedFrom ? (
                <span>{formattedFrom}</span>
              ) : (
                <FormattedMessage {...fromPlaceholderIntl} />
              )}
            </button>
          </Col>
          <Col xs={6}>
            <button type="button" styleName="button" onClick={this.openModalTo}>
              {formattedTo ? (
                <span>{formattedTo}</span>
              ) : (
                <FormattedMessage {...toPlaceholderIntl} />
              )}
            </button>
          </Col>
        </Row>

        <Modal
          onHide={this.closeModals}
          style={modalStyle}
          backdropStyle={backdropStyle}
          show={showModal}
        >
          <div styleName="dialog">
            <DatePicker
              {...datePickerProps}
              enableOutsideDays={false}
              initialMonth={initialMonth}
              disabledDays={
                showModalFrom ? this.disabledDaysFrom : this.disabledDaysTo
              }
              onChange={this.handleChange}
            />
            <Row>
              <Col xs={6}>
                <button
                  type="button"
                  styleName="clear-button"
                  onClick={showModalFrom ? this.clearFrom : this.clearTo}
                >
                  <FormattedMessage {...actionsMessages.clearText} />
                </button>
              </Col>
              <Col xs={6}>
                <button
                  type="button"
                  styleName="close-button"
                  onClick={this.closeModals}
                >
                  <FormattedMessage {...actionsMessages.closeText} />
                </button>
              </Col>
            </Row>
          </div>
        </Modal>
      </div>
    );
  }
}

DateRangePickerPortal.propTypes = {
  ...DatePicker.propTypes,
  fromPlaceholderIntl: PropTypes.object,
  toPlaceholderIntl: PropTypes.object,
};

DateRangePickerPortal.defaultProps = {
  fromPlaceholderIntl: words.from,
  toPlaceholderIntl: words.to,
};

export default DateRangePickerPortal;
