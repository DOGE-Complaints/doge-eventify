/**
 * When
 */

import PropTypes from 'prop-types';

import React from 'react';
import { FormattedMessage } from 'react-intl';
import { Field, FieldArray, change, formValueSelector } from 'redux-form';
import { connect } from 'react-redux';
import _ from 'lodash';

import FieldError from 'components/FieldError';
import WeeksTable from 'components/WeeksTable';
import FormControl from 'components/FormControl';
import { Row, Col } from 'components/Grid';
import { TabsButtons } from 'components/Tabs';
import { EventSchedulingTypeEnum } from 'core/evt-enums';
import { dateTime, validationMessages } from 'commonMessages';
import { FORM_NAME } from '../constants';
import * as Fields from '../Fields';
import { DefaultDuration } from '../components';
import messages from '../messages';
import { IS_INCORRECT_TIME_RANGE } from '../validation';

function SpecificDates({ blocked }) {
  return (
    <div>
      <Row>
        <Col xs={9} sm={5} style={{ maxWidth: 278 }}>
          <FormControl
            labelIntlMessage={messages.specificDatesPickerLabel}
            withStar
          >
            <Fields.Days name="specificDates" disabled={blocked} />
          </FormControl>
        </Col>
        <Col xs={3} sm={3}>
          <FormControl labelIntlMessage={messages.durationLabel} withStar>
            <DefaultDuration disabled={blocked} />
          </FormControl>
        </Col>
      </Row>
      <Fields.SpecificDatesTimeRules disabled={blocked} />
    </div>
  );
}

function Regular({ blocked }) {
  return (
    <div>
      <Row>
        <Col xs={9} sm={5} style={{ maxWidth: 278 }}>
          <FormControl labelIntlMessage={messages.periodDatesPickerLabel}>
            <Fields.DateRange
              name="dateRange"
              withCheckboxes
              disabled={blocked}
            />
          </FormControl>
        </Col>
        <Col xs={3} sm={3}>
          <FormControl labelIntlMessage={messages.durationLabel} withStar>
            <DefaultDuration disabled={blocked} />
          </FormControl>
        </Col>
      </Row>

      <FormControl labelIntlMessage={messages.regularityRulesLabel} withStar>
        <FieldArray
          name="regularWeekDays"
          count={5}
          component={WeeksTable}
          disabled={blocked}
          withCheckboxes
        />
        <Field
          name="regularWeekDays"
          component={({ meta }) =>
            meta.submitFailed && meta.invalid && meta.error ? (
              <div>
                <FieldError>{meta.error}</FieldError>
              </div>
            ) : null
          }
        />
      </FormControl>

      <FormControl>
        <Fields.RegularTimeRules maxWeekNumber={5} disabled={blocked} />
      </FormControl>

      <Row style={{ marginBottom: 8 }}>
        <Col xs={7}>
          <FormControl>
            <Field
              name="specificDatesInRegular"
              component={Fields.SpecificDatesInRegular}
              disabled={blocked}
            />
          </FormControl>
        </Col>
      </Row>
      <Row>
        <Col xs={7}>
          <FormControl>
            <Field
              name="holidayBreaks"
              component={({ input: { value } }) => (
                <Fields.HolidayBreaks
                  showHolidayBreaks={Boolean(value.length)}
                  disabled={blocked}
                />
              )}
            />
          </FormControl>
        </Col>
      </Row>
    </div>
  );
}

function Exhibition({ blocked }) {
  return (
    <div>
      <Row>
        <Col xs={10} sm={5} style={{ maxWidth: 278 }}>
          <FormControl labelIntlMessage={messages.periodDatesPickerLabel}>
            <Fields.DateRange name="dateRange" disabled={blocked} />
          </FormControl>
        </Col>
      </Row>

      <FormControl labelIntlMessage={dateTime.week} withStar>
        <FieldArray
          showLabel={false}
          name="exhibitionWeekDays"
          count={1}
          component={WeeksTable}
          disabled={blocked}
        />
        <Field
          name="exhibitionWeekDays"
          component={({ meta }) => {
            return meta.submitFailed && meta.invalid && meta.error ? (
              <div>
                <FieldError>{meta.error}</FieldError>
              </div>
            ) : null;
          }}
        />
      </FormControl>

      <Fields.ExhibitionTimeRules disabled={blocked} />

      <Field
        name="exhibitionDefaultTime"
        component={({ meta }) => {
          const defaultTimeError = _.some([
            _.get(meta.error, 'startTime') === IS_INCORRECT_TIME_RANGE,
            _.get(meta.error, 'endTime') === IS_INCORRECT_TIME_RANGE,
          ]);

          return (
            defaultTimeError && (
              <div>
                <FieldError>
                  <FormattedMessage
                    {...validationMessages.errorExhibitionDefaultTime}
                  />
                </FieldError>
              </div>
            )
          );
        }}
      />
      <Field
        name="exhibitionWeekDays"
        component={({ meta }) => {
          const timeRulesErrors = _.flatMap(meta.error, 'timeRules');
          const timeRulesRangeErrors = timeRulesErrors.filter(o =>
            _.some([
              _.get(o, 'startTime') === IS_INCORRECT_TIME_RANGE,
              _.get(o, 'endTime') === IS_INCORRECT_TIME_RANGE,
            ]),
          );
          const showTimeRangeError = _.size(timeRulesRangeErrors) > 0;

          return (
            showTimeRangeError && (
              <div>
                <FieldError>
                  <FormattedMessage
                    {...validationMessages.errorExhibitionTime}
                  />
                </FieldError>
              </div>
            )
          );
        }}
      />
      <Row style={{ marginTop: 10 }}>
        <Col xs={7}>
          <FormControl>
            <Field
              name="holidayBreaks"
              component={({ input: { value } }) => (
                <Fields.HolidayBreaks
                  showHolidayBreaks={Boolean(value.length)}
                  disabled={blocked}
                />
              )}
            />
          </FormControl>
        </Col>
      </Row>
    </div>
  );
}

function WhenTabs({ input, blocked, locationsLength, resetLocationsSession }) {
  const { onChange, value } = input;
  const schedulingType = EventSchedulingTypeEnum.of(value);
  const selectedIndex = schedulingType ? schedulingType.ordinal : 0;
  const enumValues = EventSchedulingTypeEnum.enumValues;
  const onSelect = index => {
    for (let i = 0; i < locationsLength; i++) {
      resetLocationsSession(i);
    }

    if (!blocked) onChange(enumValues[index].name);
  };

  return (
    <TabsButtons
      tabsProps={{
        onSelect,
        selectedIndex,
      }}
      tabsList={[
        <FormattedMessage
          {...EventSchedulingTypeEnum.SPECIFIC_DATES.translate}
        />,
        <FormattedMessage {...EventSchedulingTypeEnum.REGULAR.translate} />,
        <FormattedMessage {...EventSchedulingTypeEnum.EXHIBITION.translate} />,
      ]}
      panelsList={[
        <SpecificDates blocked={blocked} />,
        <Regular blocked={blocked} />,
        <Exhibition blocked={blocked} />,
      ]}
      disabled={blocked}
    />
  );
}

WhenTabs.propTypes = {
  input: PropTypes.object.isRequired,
  resetLocationsSession: PropTypes.func.isRequired,
  locationsLength: PropTypes.number.isRequired,
};

const selector = formValueSelector(FORM_NAME);

const ConnectedWhenTabs = connect(
  state => ({
    locationsLength: _.size(selector(state, 'locations')),
  }),
  dispatch => ({
    resetLocationsSession: index =>
      dispatch(change(FORM_NAME, `locations[${index}].dateTimeRules`, [])),
  }),
)(WhenTabs);

function When({ blocked }) {
  return (
    <div>
      <FormControl labelIntlMessage={messages.schedulingTypeLabel} withStar>
        <Field
          name="schedulingType"
          component={ConnectedWhenTabs}
          blocked={blocked}
        />
      </FormControl>
    </div>
  );
}

When.propTypes = {};

export default When;
