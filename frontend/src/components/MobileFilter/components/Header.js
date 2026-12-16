/**
 * MobileFilterHeader
 */

import React from 'react';
import PropTypes from 'prop-types';
import { FormattedMessage } from 'react-intl';
import { connect } from 'react-redux';
import { reset, change, clearFields, getFormInitialValues } from 'redux-form';
import _ from 'lodash';

import { messageShape } from 'core/evt-prop-types';
import { actionsMessages } from 'commonMessages';
import '../styles.scss';

const propTypes = {
  titleMsg: messageShape.isRequired,
  screen: PropTypes.string.isRequired,
  clearFields: PropTypes.func.isRequired,
  resetForm: PropTypes.func.isRequired,
  changeField: PropTypes.func.isRequired,

  formInitialValues: PropTypes.object,
  onResetClick: PropTypes.func,
  onCloseClick: PropTypes.func,
};

const defaultProps = {
  formInitialValues: {},
  onResetClick: _.noop,
  onCloseClick: _.noop,
};

class MobileFilterHeader extends React.PureComponent {
  handleResetClick = e => {
    e.preventDefault();

    const { screen, clearFields, onResetClick } = this.props;

    onResetClick();

    switch (screen) {
      case 'MainScreen':
        clearFields(
          'dateFrom',
          'dateTo',
          'specificDates',
          'noStartDate',
          'noEndDate',
          'dayPart',
          'ageCategories',
          'adultPresence',
          'weekDay',
          'format',
          'tags',
          'languages',
        );
        break;
      case 'DatesPickerScreen':
        clearFields(
          'dateFrom',
          'dateTo',
          'specificDates',
          'noStartDate',
          'noEndDate',
        );
        break;
      case 'FormatsScreen':
        clearFields('format');
        break;
      case 'TagsScreen':
        clearFields('tags');
        break;
      default:
        return;
    }
  };

  handleCloseClick = e => {
    e.preventDefault();

    const {
      screen,
      onCloseClick,
      formInitialValues,
      changeField,
      resetForm,
    } = this.props;

    onCloseClick();

    switch (screen) {
      case 'MainScreen':
        resetForm();
        break;
      case 'DatesPickerScreen':
        changeField('dateFrom', _.get(formInitialValues, 'dateFrom'));
        changeField('dateTo', _.get(formInitialValues, 'dateTo'));
        changeField('specificDates', _.get(formInitialValues, 'specificDates'));
        changeField('noStartDate', _.get(formInitialValues, 'noStartDate'));
        changeField('noEndDate', _.get(formInitialValues, 'noEndDate'));
        break;
      case 'FormatsScreen':
        changeField('format', _.get(formInitialValues, 'format'));
        break;
      case 'TagsScreen':
        changeField('tags', _.get(formInitialValues, 'tags'));
        break;
      default:
        return;
    }
  };

  render() {
    const { titleMsg } = this.props;

    return (
      <header styleName="header">
        <button
          type="button"
          styleName="link header__reset-btn"
          onClick={this.handleResetClick}
        >
          <FormattedMessage {...actionsMessages.reset} />
        </button>

        <h1 styleName="header__title">
          <FormattedMessage {...titleMsg} />
        </h1>

        <button
          type="button"
          styleName="header__close-btn"
          onClick={this.handleCloseClick}
        >
          <svg width="20px" height="20px" viewBox="0 0 20 20">
            <g
              stroke="none"
              strokeWidth="1"
              fill="currentColor"
              fillRule="evenodd"
            >
              <rect
                transform="translate(10.000000, 10.000000) rotate(45.000000) translate(-10.000000, -10.000000) "
                x="-2"
                y="9"
                width="24"
                height="2"
              />
              <rect
                transform="translate(10.000000, 10.000000) scale(-1, 1) rotate(45.000000) translate(-10.000000, -10.000000) "
                x="-2"
                y="9"
                width="24"
                height="2"
              />
            </g>
          </svg>
        </button>
      </header>
    );
  }
}

MobileFilterHeader.propTypes = propTypes;
MobileFilterHeader.defaultProps = defaultProps;

const formInitialValuesSelector = getFormInitialValues('filter');

export default connect(
  state => ({
    formInitialValues: formInitialValuesSelector(state),
  }),
  dispatch => ({
    resetForm: () => dispatch(reset('filter')),
    changeField: (...args) => dispatch(change('filter', ...args)),
    clearFields: (...fields) =>
      dispatch(clearFields('filter', true, true, ...fields)),
  }),
)(MobileFilterHeader);
