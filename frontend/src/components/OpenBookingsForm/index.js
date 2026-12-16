/**
 * OpenBookingsForm
 */

import PropTypes from 'prop-types';

import React from 'react';
import { compose } from 'recompose';
import { reduxForm, Field, FieldArray } from 'redux-form';
import { FormattedMessage } from 'react-intl';
import Immutable from 'seamless-immutable';
import _ from 'lodash';

import { withTranslate } from 'containers/Translate';
import Translate from 'containers/Translate';
import Form from 'components/Form';
import Icon from 'components/Icon';
import Select from 'components/Select';
import renderSelect from 'components/Select/render';
import SelectSessionsTree from 'components/SelectSessionsTree';
import Link from 'containers/Link';
import Checkbox from 'components/Checkbox';
import renderInputText from 'components/InputText/render';
import { Grid } from 'components/Grid';
import InputDateRange from 'components/InputDate/InputDateRange';
import UserEventsOrganiserDropdown from 'components/UserEventsOrganiserDropdown';
import FormControl from 'components/FormControl';
import StickyButtonsContainer from 'containers/StickyButtonsContainer';
import Button from 'components/Button';
import FieldError from 'components/FieldError';
import langs from 'constants/langs';
import { EventSchedulingTypeEnum } from 'core/evt-enums';
import { dateTime } from 'commonMessages';

import messages from './messages';
import styles from './styles.scss';

const propTypes = {
  translate: PropTypes.func.isRequired,
  onEventChange: PropTypes.func.isRequired,
  onOrganiserChange: PropTypes.func.isRequired,
  handleSubmit: PropTypes.func.isRequired,
  resetForm: PropTypes.func.isRequired,
  changeInstancesList: PropTypes.func.isRequired,

  organisers: PropTypes.array,
  events: PropTypes.array,
  currentEvent: PropTypes.object,
  sessionsByLocation: PropTypes.object,
  schedulingTypeEnum: PropTypes.object,
  allSessionsChecked: PropTypes.bool,
};

const defaultProps = {
  organisers: [],
  events: [],
  currentEvent: null,
  sessionsByLocation: null,
  schedulingTypeEnum: null,
  allSessionsChecked: false,
};

class OpenBookingsForm extends React.PureComponent {
  componentDidMount() {
    const { organiserId, organisers, onOrganiserChange } = this.props;

    if (_.isNull(organiserId) && !_.isEmpty(organisers))
      onOrganiserChange(organisers[0].id);
  }

  handleEventChange = eventId => {
    const { onEventChange, resetForm } = this.props;

    onEventChange(eventId);
    _.delay(() => {
      resetForm();
    }, 500);
  };

  addSchedulingType = sessions => {
    const { schedulingTypeEnum } = this.props;

    return _.map(sessions, session => ({
      ...session,
      schedulingType: schedulingTypeEnum.name,
    }));
  };

  renderOrganiserSelect = ({ input }) => {
    const { organisers, onOrganiserChange } = this.props;
    const onChange = organiserId => {
      input.onChange(organiserId);
      onOrganiserChange(organiserId);
    };

    return (
      <UserEventsOrganiserDropdown
        organisers={organisers}
        activeId={input.value}
        onChange={onChange}
      />
    );
  };

  renderEventSelect = props => {
    const { input, meta, ...restProps } = props;
    const { value, onChange, onBlur } = input;

    const selectProps = {
      ...restProps,
      onChange: eventId => {
        onChange(eventId);
        this.handleEventChange(eventId);
      },
      onBlur: () => onBlur(input.value),
      invalid: meta.touched && meta.invalid,
      error: meta.error,
      name: input.name,
      value,
    };

    return <Select {...selectProps} />;
  };

  renderLocation = ({ input }) => {
    const { currentEvent } = this.props;
    const locations = _.get(currentEvent, 'locations', []);
    const location = _.find(locations, ['id', _.toNumber(input.value)]);
    const address = _.get(location, ['address', 'address'], '');
    const place = _.get(location, 'place', null);

    return (
      <div styleName="location-title">
        <Icon
          name="pin"
          color="green"
          fontSize="20px"
          styleName="location__header__icon"
        />
        <span>
          {place && (
            <span>
              <Translate value={place.title} />,{' '}
            </span>
          )}
          {address}
        </span>
      </div>
    );
  };

  renderAllSessionsCheckbox = ({ input, labelIntl }) => {
    const {
      sessionsByLocation,
      allSessionsChecked,
      changeInstancesList,
    } = this.props;
    const { name, value, onChange } = input;

    const newValue = allSessionsChecked ? value : false;

    const handleChange = () => {
      if (value) {
        const emptyInstancesList = _.map(
          sessionsByLocation,
          (instances, locationId) => ({
            locationId,
            sessions: [],
          }),
        );
        changeInstancesList(emptyInstancesList);
      } else {
        const fullInstancesList = _.map(
          sessionsByLocation,
          (instances, locationId) => ({
            locationId,
            sessions: _.map(instances, 'id'),
          }),
        );

        changeInstancesList(fullInstancesList);
      }

      onChange(!value);
    };

    return (
      <Checkbox
        labelIntl={labelIntl}
        name={name}
        checked={newValue}
        onChange={handleChange}
        value="allSessions"
      />
    );
  };

  renderInstanceSessions = ({ input, locationId }) => {
    const { sessionsByLocation } = this.props;
    const { value, onChange } = input;
    const sessions = _.get(sessionsByLocation, locationId, []);
    const sessionsWithSchedulingType = this.addSchedulingType(sessions);

    return (
      <SelectSessionsTree
        styleName="location__sessions-tree"
        nodes={sessionsWithSchedulingType}
        checked={value}
        onChange={onChange}
      />
    );
  };

  renderPeriod = ({ input, meta }) => {
    const { onChange, ...restInputProps } = input;
    const value = input.value || Immutable.from({});

    return (
      <div styleName="period">
        <InputDateRange
          {...restInputProps}
          onChange={data => {
            onChange(Immutable.merge(value, Immutable.from(data)));
          }}
          onClear={() => {
            input.onChange({ from: null, to: null });
          }}
          from={value.from}
          to={value.to}
          placeholderIntl={dateTime.period}
          enableOutsideDays
        />
        {meta.invalid &&
          _.isObject(meta.error) && <FieldError>{meta.error}</FieldError>}
      </div>
    );
  };

  renderAmountList = ({ fields }) => {
    return (
      <div>
        {fields.map(field => {
          return (
            <div key={field} styleName="location-bloc">
              <Field
                name={`${field}.locationId`}
                component={this.renderLocation}
              />
              <div styleName="amount">
                <Field
                  name={`${field}.amount`}
                  component={renderInputText}
                  styleName="amount__input"
                />
                <span styleName="amount__label">
                  <FormattedMessage {...messages.persons} />
                </span>
              </div>
            </div>
          );
        })}
      </div>
    );
  };

  renderInstancesList = ({ fields }) => {
    return (
      <div>
        {fields.map((field, index) => {
          return (
            <div key={field} styleName="location-bloc">
              <Field
                name={`${field}.locationId`}
                component={this.renderLocation}
              />
              <Field
                name={`${field}.sessions`}
                component={this.renderInstanceSessions}
                locationId={fields.get(index).locationId}
              />
            </div>
          );
        })}
      </div>
    );
  };

  renderLanguageTitle = ({ input }) => {
    const lang = langs.findBy('code', input.value);

    return lang ? <span>{lang.name}</span> : null;
  };

  renderFormsList = ({ fields, options }) => {
    return (
      <div>
        {fields.map(field => {
          return (
            <div key={field} styleName="location-bloc">
              <Field
                name={`${field}.language`}
                component={this.renderLanguageTitle}
              />
              <div styleName="form-select">
                <Field
                  name={`${field}.sessions`}
                  component={renderSelect}
                  options={options}
                  valueKey="id"
                  labelKey="title"
                  placeholder={<FormattedMessage {...messages.selectForm} />}
                  searchable
                  simpleValue
                />
              </div>
            </div>
          );
        })}
      </div>
    );
  };

  render() {
    const {
      events,
      currentEvent,
      schedulingTypeEnum,
      handleSubmit,
      translate,
      organiserId,
    } = this.props;
    const showPeriod =
      schedulingTypeEnum !== EventSchedulingTypeEnum.SPECIFIC_DATES;
    const eventLanguages = _.get(currentEvent, 'languages', []);
    const moreThanOneLanguage =
      !_.isNull(eventLanguages) && eventLanguages.length > 1;
    const registrationFormsSectionMessage = moreThanOneLanguage
      ? messages.registrationFormsMultipleLanguages
      : messages.registrationFormsSingleLanguage;
    const eventSelectOptions = _.map(events, event => ({
      id: event.id,
      title: translate(event.title),
    }));

    return (
      <Grid maxWidth={700}>
        <Form styleName="form" onSubmit={handleSubmit}>
          <FormControl>
            <Field name="organiser" component={this.renderOrganiserSelect} />
          </FormControl>

          {organiserId && (
            <FormControl labelIntlMessage={messages.chooseEvent} withStar>
              <Field
                name="event"
                component={this.renderEventSelect}
                options={eventSelectOptions}
                valueKey="id"
                labelKey="title"
                placeholder={<FormattedMessage {...messages.selectEvent} />}
                noResultsText={<FormattedMessage {...messages.hasNoEvents} />}
                searchable
                simpleValue
              />
            </FormControl>
          )}

          {currentEvent && (
            <div>
              <FormControl labelIntlMessage={messages.chooseSessions} withStar>
                <div styleName="all-sessions-checkbox">
                  <Field
                    name="allSessions"
                    component={this.renderAllSessionsCheckbox}
                    labelIntl={messages.allSessions}
                  />
                </div>
                <FieldArray
                  name="instancesList"
                  component={this.renderInstancesList}
                />
              </FormControl>

              {showPeriod && (
                <FormControl labelIntlMessage={messages.periodOfTime} withStar>
                  <Field name="period" component={this.renderPeriod} />
                </FormControl>
              )}

              <FormControl labelIntlMessage={messages.amountOfPersons}>
                <FieldArray
                  name="amountList"
                  component={this.renderAmountList}
                />
              </FormControl>

              <FormControl labelIntlMessage={registrationFormsSectionMessage}>
                <FieldArray
                  name="formsList"
                  component={this.renderFormsList}
                  forms={[]}
                />

                <Link to={`/`} styleName="manage-forms-link">
                  <Icon
                    name="pen"
                    color="inherit"
                    fontSize="16px"
                    containerClassName={styles.icon}
                  />
                  <FormattedMessage {...messages.manageForms} />
                </Link>
              </FormControl>
            </div>
          )}
          <StickyButtonsContainer>
            <Button
              type="success"
              onClick={handleSubmit}
              disabled={!currentEvent}
            >
              <FormattedMessage {...messages.openBookings} />
            </Button>
          </StickyButtonsContainer>
        </Form>
      </Grid>
    );
  }
}

OpenBookingsForm.propTypes = propTypes;
OpenBookingsForm.defaultProps = defaultProps;

const reduxFormEnhancer = reduxForm({
  form: 'openBookings',
  enableReinitialize: true,
  keepDirtyOnReinitialize: true,
});

export default compose(withTranslate, reduxFormEnhancer)(OpenBookingsForm);
