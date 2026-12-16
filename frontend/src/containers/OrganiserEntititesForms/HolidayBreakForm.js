/**
 *
 * OrganiserHolidayBreakForm
 */

import PropTypes from 'prop-types';

import React from 'react';
import { connect } from 'react-redux';
import { FormattedMessage } from 'react-intl';
import { Field, reduxForm } from 'redux-form';
import shortId from 'shortid';
import moment from 'moment';
import _ from 'lodash';

import { Row, Col } from 'components/Grid';
import Button from 'components/Button';
import Form from 'components/Form';
import FormError from 'components/FormError';
import FormControl from 'components/FormControl';
import SwitchLanguageBadge from 'components/SwitchLanguageBadge';
import { renderDateRangePicker } from 'components/DatePicker';
import renderInputText from 'components/InputText/render';
import { makeSelectAllHolidayBreaks } from 'services/api/selectors';
import { holidayBreakActions } from 'services/api/actions';
import { actionsMessages, words } from 'commonMessages';
import { required } from 'utils/validator';

const propTypes = {
  handleSubmit: PropTypes.func.isRequired,
  onDelete: PropTypes.func.isRequired,
  onChangeActiveLang: PropTypes.func.isRequired,

  entityId: PropTypes.oneOfType([PropTypes.number, PropTypes.string]),
  onCancel: PropTypes.func,
  languages: PropTypes.arrayOf(PropTypes.string),
  activeLang: PropTypes.string,
  onDeleteSuccess: PropTypes.func,
  showSaveButton: PropTypes.bool,
  showDeleteButton: PropTypes.bool,
  showCancelButton: PropTypes.bool,
  errorMessage: PropTypes.string,
  submitting: PropTypes.bool,
};

const defaultProps = {
  entityId: null,
  onCancel: null,
  languages: [],
  activeLang: null,
  showSaveButton: true,
  showDeleteButton: true,
  showCancelButton: true,
  errorMessage: null,
  submitting: false,
  onDeleteSuccess: _.noop,
};

export class OrganiserPaymentOptionForm extends React.PureComponent {
  constructor(props) {
    super(props);

    this.formId = shortId.generate();
    this.nameFieldId = `${this.formId}-nameField`;
  }

  handleClickDelete = () => {
    const { onDelete, onDeleteSuccess, entityId } = this.props;
    return onDelete(entityId).then(() => {
      onDeleteSuccess();
    });
  };

  renderLanguageSwitcher = () => {
    const { languages, activeLang, onChangeActiveLang } = this.props;
    return (
      <SwitchLanguageBadge
        availableLangs={languages}
        activeLang={activeLang}
        onChange={onChangeActiveLang}
      />
    );
  };

  render() {
    const {
      handleSubmit,
      submitting,
      errorMessage,
      entityId,
      onCancel,
      languages,
      activeLang,
      showSaveButton,
      showDeleteButton,
      showCancelButton,
    } = this.props;
    const showButtons = showSaveButton || showDeleteButton || showCancelButton;
    const langsEmpty = languages.length === 0;

    return (
      <Form onSubmit={handleSubmit}>
        {errorMessage && <FormError>{errorMessage}</FormError>}

        <FormControl labelIntlMessage={words.name} labelFor={this.nameFieldId}>
          <Field
            id={this.nameFieldId}
            name={`title.${activeLang}`}
            validate={required}
            disabled={langsEmpty}
            component={renderInputText}
            icon={this.renderLanguageSwitcher}
          />
        </FormControl>

        <FormControl>
          <Field
            name="dates"
            enableOutsideDays
            component={renderDateRangePicker}
          />
        </FormControl>

        {showButtons && (
          <Row end="xs" style={{ marginTop: 16 }}>
            {showDeleteButton &&
              entityId && (
                <Col style={{ marginRight: 'auto' }} auto>
                  <Button
                    type="info"
                    onClick={this.handleClickDelete}
                    disabled={submitting}
                    size="medium"
                  >
                    <FormattedMessage {...actionsMessages.deleteText} />
                  </Button>
                </Col>
              )}

            {showSaveButton && (
              <Col auto>
                <Button
                  type="success"
                  onClick={handleSubmit}
                  disabled={submitting}
                  size="medium"
                >
                  <FormattedMessage {...actionsMessages.saveText} />
                </Button>
              </Col>
            )}

            {showCancelButton &&
              onCancel && (
                <Col auto>
                  <Button
                    type="info"
                    onClick={onCancel}
                    disabled={submitting}
                    size="medium"
                  >
                    <FormattedMessage {...actionsMessages.cancelText} />
                  </Button>
                </Col>
              )}
          </Row>
        )}
      </Form>
    );
  }
}

OrganiserPaymentOptionForm.propTypes = propTypes;
OrganiserPaymentOptionForm.defaultProps = defaultProps;

const EnhancedForm = reduxForm({
  form: 'holidayBreak',
})(OrganiserPaymentOptionForm);

const entitiesSelector = makeSelectAllHolidayBreaks();

function mapStateToProps(state, props) {
  const { entityId } = props;
  let initialValues = props.initialValues;
  if (entityId && !initialValues) {
    const entity = _.find(entitiesSelector(state), ['id', entityId]);
    initialValues = {
      title: _.get(entity, 'title'),
      dates: {
        from: moment(_.get(entity, 'fromDate'), 'YYYY-MM-DD').toDate(),
        to: moment(_.get(entity, 'toDate'), 'YYYY-MM-DD').toDate(),
      },
    };
  }
  return {
    initialValues,
  };
}

function mapDispatchToProps(dispatch) {
  return {
    onSubmit({ title, dates }, d, props) {
      const { entityId } = props;
      const requsetData = {
        title,
        fromDate: moment(_.get(dates, 'from')).format('YYYY-MM-DD'),
        toDate: moment(_.get(dates, 'to')).format('YYYY-MM-DD'),
      };
      if (entityId) {
        return dispatch(holidayBreakActions.update(entityId, requsetData));
      }
      return dispatch(holidayBreakActions.create(requsetData));
    },
    onDelete(entityId) {
      return dispatch(holidayBreakActions.delete(entityId));
    },
  };
}

export default connect(mapStateToProps, mapDispatchToProps)(EnhancedForm);
