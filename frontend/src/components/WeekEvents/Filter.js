/**
 * WeekEventsFilter
 */

import PropTypes from 'prop-types';

import React from 'react';
import { injectIntl, intlShape } from 'react-intl';
import { withTranslate, getTranslateKey } from 'containers/Translate';
import { compose } from 'recompose';
import { connect } from 'react-redux';
import { reduxForm, Field, change, getFormValues } from 'redux-form';
import { createStructuredSelector } from 'reselect';
import { createSelector } from 'reselect';
import _ from 'lodash';

import { makeSelectUserLanguages } from 'services/api/selectors';
import { makeSelectLocale } from 'services/intl';
import Dropdown from 'components/Dropdown';
import Checkbox from 'components/Checkbox';
import EvtSelectbox from 'components/EvtSelectbox';
import { AgeCategoryEnum } from 'core/evt-enums';
import { words, phrases, dateTime } from 'commonMessages';

import './styles.scss';

const dayPartLabels = {
  1: dateTime.dayPartMorning,
  2: dateTime.dayPartDay,
  3: dateTime.dayPartEvening,
};

const dayPartOptionsSelector = createSelector(
  props => _.get(props, 'events', {}),
  events =>
    _.isArray(events)
      ? events.reduce(
          (acc, event) =>
            _.some(acc, ['value', event.dayPart])
              ? acc
              : [
                  ...acc,
                  {
                    value: _.toString(event.dayPart),
                    label: dayPartLabels[event.dayPart],
                  },
                ],
          [],
        )
      : [],
);

const locationOptionsSelector = createSelector(
  props => _.get(props, 'events', {}),
  events =>
    _.isArray(events)
      ? events.reduce(
          (acc, event) =>
            _.some(acc, ['value', event.locaionId])
              ? acc
              : [
                  ...acc,
                  { value: _.toString(event.locationId), label: event.address },
                ],
          [],
        )
      : [],
);

const ageCategoriesOptionsSelector = createSelector(
  props => _.get(props, 'events', {}),
  events =>
    _.isArray(events)
      ? events
          .reduce((acc, event) => {
            const uniqOptions = _.difference(event.ageCategories, acc);
            return _.isEmpty(uniqOptions) ? acc : [...acc, ...uniqOptions];
          }, [])
          .map(ageCategory => {
            const ageCategoryEnum = AgeCategoryEnum.enumValueOf(ageCategory);
            return {
              value: ageCategoryEnum.name,
              label: ageCategoryEnum.translate,
              ordinal: ageCategoryEnum.ordinal,
            };
          })
      : [],
);

const tagsOptionsSelector = createSelector(
  props => _.get(props, 'events', {}),
  events =>
    _.isArray(events)
      ? _.flatMap(
          events.reduce((tagsAcc, event) => {
            const uniqTags = _.reduce(
              event.tags,
              (acc, tag, tagId) =>
                _.has(acc, tagId) ? acc : { ...acc, [tagId]: tag },
              {},
            );
            return _.isEmpty(uniqTags) ? tagsAcc : { ...tagsAcc, ...uniqTags };
          }, {}),
          (tag, tagId) => ({
            value: tagId,
            label: tag.title,
          }),
        )
      : [],
);

const propTypes = {
  updateEvents: PropTypes.func.isRequired,
  intl: intlShape.isRequired,
  translate: PropTypes.func.isRequired,
  changeFilterValues: PropTypes.func.isRequired,
  language: PropTypes.array.isRequired,

  events: PropTypes.array,
  formValues: PropTypes.object,
};

const defaultProps = {
  events: [],
  formValues: {},
};

class WeekEventsFilter extends React.PureComponent {
  constructor(props) {
    super(props);

    this.state = {
      filterOptions: this.getFilterOptions(props),
    };
  }

  UNSAFE_componentWillReceiveProps(nextProps) {
    const { changeFilterValues } = this.props;
    const { formValues } = nextProps;
    const newFilterOptions = this.getFilterOptions(nextProps);

    this.setState({
      filterOptions: newFilterOptions,
    });

    const checkedFormValues = _.mapValues(formValues, (values, field) =>
      values.reduce(
        (acc, value) =>
          _.some(newFilterOptions[field], ['value', value])
            ? [...acc, value]
            : acc,
        [],
      ),
    );

    _.mapValues(checkedFormValues, (values, field) => {
      const valuesChanged = !_.isEqual(values, formValues[field]);
      if (valuesChanged) changeFilterValues(field, values);
    });
  }

  getFilterOptions = props => {
    const { translate, language } = props;
    const eventOptions = _.flatMap(props.events, event => ({
      title: translate(event.title),
      value: _.toString(event.eventId),
    }));
    const sortedEventOptions = _.sortBy(eventOptions, ['title']);
    const dayPartOptions = dayPartOptionsSelector(props);
    const locationOptions = locationOptionsSelector(props);
    const ageCategoriesOptions = _.sortBy(
      ageCategoriesOptionsSelector(props),
      'ordinal',
    );
    const tagsOptions = tagsOptionsSelector(props);
    let sortedTagsOptions = [];
    if (!_.isEmpty(tagsOptions)) {
      sortedTagsOptions = _.sortBy(tagsOptions, option => {
        const locale = getTranslateKey(option.label, language);
        return _.lowerCase(
          _.get(option, ['label', locale], _.sample(option.label)),
        );
      });
    }

    return {
      events: sortedEventOptions,
      dayPart: dayPartOptions,
      locationId: locationOptions,
      ageCategories: ageCategoriesOptions,
      tags: sortedTagsOptions,
    };
  };

  renderDropdown = ({ input, labelIntl, options }) => {
    const { intl: { formatMessage }, translate } = this.props;
    const { value, onChange } = input;
    const translateValue = val =>
      _.has(val, 'id') ? formatMessage(val) : translate(val);
    const parsedValue = _.isArray(value) ? value : [];
    const clearValue = () => onChange([]);
    const handleChange = e => {
      const targetVal = e.target.value;
      return e.target.checked
        ? onChange(parsedValue.concat(targetVal))
        : onChange(_.without(parsedValue, targetVal));
    };
    return (
      <Dropdown
        triggerLabelIntl={labelIntl}
        triggerCount={parsedValue.length}
        onClear={clearValue}
        onClose={this.props.updateEvents}
      >
        {options.map(option => {
          const checked = value.includes(option.value);
          const label = _.isObject(option.label)
            ? translateValue(option.label)
            : option.label;

          return (
            <div key={option.value} styleName="checkbox-container">
              <Checkbox
                name={`${input.name}_${option.value}`}
                label={label}
                checked={checked}
                value={option.value}
                onChange={handleChange}
              />
            </div>
          );
        })}
      </Dropdown>
    );
  };

  renderEvents = ({ input, labelIntl, options }) => {
    const { onChange, value } = input;
    const parsedValue = _.isArray(value)
      ? _.map(value, v => _.find(options, ['value', v]))
      : [];
    const handleClear = () => onChange([]);
    const handleSelect = v => onChange(_.map(parsedValue.concat(v), 'value'));
    const handleUnselect = option =>
      onChange(_.map(parsedValue.filter(o => o !== option), 'value'));

    return (
      <EvtSelectbox
        titleIntl={labelIntl}
        options={options}
        selected={parsedValue}
        onApply={this.props.updateEvents}
        onClear={handleClear}
        onSelect={handleSelect}
        onUnselect={handleUnselect}
        onBlur={this.props.updateEvents}
        searchKeys={['title']}
        getOptionValue={option => option.value}
        getOptionLabel={option => option.title}
        embeddedVariant
        overlayWidth="x2"
      />
    );
  };

  render() {
    const { filterOptions } = this.state;

    return (
      <div styleName="filter">
        <div styleName="filter-row">
          <div styleName="filter-column">
            <Field
              name="events"
              options={filterOptions.events}
              component={this.renderEvents}
              labelIntl={phrases.allEvents}
            />
          </div>

          <div styleName="filter-column">
            <Field
              name="dayPart"
              labelIntl={phrases.partOfTheDay}
              options={filterOptions.dayPart}
              component={this.renderDropdown}
            />
          </div>

          <div styleName="filter-column">
            <Field
              name="locationId"
              labelIntl={words.location}
              options={filterOptions.locationId}
              component={this.renderDropdown}
            />
          </div>

          <div styleName="filter-column">
            <Field
              name="ageCategories"
              labelIntl={phrases.ageCategories}
              options={filterOptions.ageCategories}
              component={this.renderDropdown}
            />
          </div>

          <div styleName="filter-column">
            <Field
              name="tags"
              labelIntl={words.tags}
              options={filterOptions.tags}
              component={this.renderDropdown}
            />
          </div>
        </div>
      </div>
    );
  }
}

WeekEventsFilter.propTypes = propTypes;
WeekEventsFilter.defaultProps = defaultProps;

const languageSelector = createSelector(
  makeSelectLocale(),
  makeSelectUserLanguages(),
  (interfaceLang, userLangs) => _.uniq([interfaceLang, ...userLangs]),
);

const mapStateToProps = createStructuredSelector({
  language: languageSelector,
  formValues: getFormValues('weekFilter'),
});

function mapDispatchToProps(dispatch) {
  return {
    changeFilterValues: (fieldName, value) =>
      dispatch(change('weekFilter', fieldName, value)),
  };
}

const reduxFormEnhancer = reduxForm({
  form: 'weekFilter',
  enableReinitialize: true,
  destroyOnUnmount: false,
});

export default compose(
  connect(mapStateToProps, mapDispatchToProps),
  reduxFormEnhancer,
  injectIntl,
  withTranslate,
)(WeekEventsFilter);
