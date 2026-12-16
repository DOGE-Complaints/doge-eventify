/**
 * CalendarFilter
 */

/* eslint-disable react/no-unused-prop-types */

import PropTypes from 'prop-types';

import React from 'react';
import { FormattedMessage } from 'react-intl';
import { reduxForm, Field } from 'redux-form';
import { createSelector } from 'reselect';
import _ from 'lodash';

import Checkbox from 'components/Checkbox';
import Tree from 'components/Tree';
import Modal from 'components/Modal';
import Button from 'components/Button';
import { Row, Col } from 'components/Grid';
import Translate from 'containers/Translate';
import { AgeCategoryEnum, EventSchedulingTypeEnum } from 'core/evt-enums';
import langs from 'constants/langs';
import { actionsMessages, words, phrases, dateTime } from 'commonMessages';
import messages from './messages';
import './styles.scss';

const propTypes = {
  formatColorMap: PropTypes.object,
  availableFormats: PropTypes.arrayOf(PropTypes.string),
  availableSchedulingTypes: PropTypes.arrayOf(PropTypes.string),
  availableDayParts: PropTypes.arrayOf(PropTypes.string),
  availableLanguages: PropTypes.arrayOf(PropTypes.string),
  availableAgeCategories: PropTypes.arrayOf(PropTypes.string),
  availableTags: PropTypes.object,
  availableTagsTree: PropTypes.arrayOf(PropTypes.object),
  locations: PropTypes.arrayOf(PropTypes.object),
  locationsOnly: PropTypes.bool,
  events: PropTypes.object,
};

const defaultProps = {
  formatColorMap: null,
  availableFormats: [],
  availableSchedulingTypes: [],
  availableDayParts: [],
  availableLanguages: [],
  availableAgeCategories: [],
  availableTags: {},
  availableTagsTree: [],
  locations: [],
  locationsOnly: false,
  events: {},
};

const eventsHasProperty = (events, value, property) =>
  events.some(
    event =>
      _.isArray(event[property])
        ? _.includes(event[property], value)
        : event[property] === value,
  );

const eventsHasFormat = _.partialRight(eventsHasProperty, 'formatId');
const eventsHasLanguage = _.partialRight(eventsHasProperty, 'languages');
const eventsHasAgeCategory = _.partialRight(eventsHasProperty, 'ageCategories');
const eventsHasSchedulingType = _.partialRight(
  eventsHasProperty,
  'schedulingType',
);
const eventsHasDayPart = _.partialRight(eventsHasProperty, 'dayPart');

const formatOptionsSelector = createSelector(
  props => _.get(props, 'availableFormats', []),
  props => _.get(props, 'events', {}),
  (availableFormats, events) => {
    const flattenedEvents = _.flatMap(events);
    return _.isArray(availableFormats)
      ? availableFormats
          .map(format => {
            return {
              label: format.title,
              value: format.id,
            };
          })
          .filter(formatItem =>
            eventsHasFormat(flattenedEvents, formatItem.value),
          )
      : [];
  },
);

const schedulingOptionsSelector = createSelector(
  props => _.get(props, 'availableSchedulingTypes', []),
  props => _.get(props, 'events', {}),
  (availableSchedulingTypes = [], events) => {
    const flattenedEvents = _.flatMap(events);
    return _.isArray(availableSchedulingTypes)
      ? availableSchedulingTypes
          .map(schedulingName => {
            const schedulingEnum = EventSchedulingTypeEnum.enumValueOf(
              schedulingName,
            );
            return {
              labelIntl: schedulingEnum.otherTranslate,
              value: schedulingEnum.name,
            };
          })
          .filter(formatItem =>
            eventsHasSchedulingType(flattenedEvents, formatItem.value),
          )
      : [];
  },
);

const languagesOptionsSelector = createSelector(
  props => _.filter(_.get(props, 'availableLanguages', []), _.isString),
  props => _.get(props, 'events', {}),
  (availableLanguages = [], events) => {
    const flattenedEvents = _.flatMap(events);
    return _.isArray(availableLanguages)
      ? availableLanguages
          .map(langCode => {
            const lang = langs.findBy('code', langCode);
            return {
              label: lang.name,
              value: langCode,
            };
          })
          .filter(languageItem =>
            eventsHasLanguage(flattenedEvents, languageItem.value),
          )
      : [];
  },
);

const ageCategoriesOptionsSelector = createSelector(
  props => _.get(props, 'availableAgeCategories', []),
  props => _.get(props, 'events', {}),
  (availableAgeCategories = [], events) => {
    const flattenedEvents = _.flatMap(events);
    return _.isArray(availableAgeCategories)
      ? availableAgeCategories
          .map(ageCategoryName => {
            const ageCategoryEnum = AgeCategoryEnum.enumValueOf(
              ageCategoryName,
            );
            return {
              labelIntl: ageCategoryEnum.translate,
              value: ageCategoryEnum.name,
              order: ageCategoryEnum.ordinal,
            };
          })
          .filter(ageCategoriesItem =>
            eventsHasAgeCategory(flattenedEvents, ageCategoriesItem.value),
          )
      : [];
  },
);

const tagsSelector = createSelector(
  props => _.get(props, 'availableTags', {}),
  (tags = {}) => (_.isObject(tags) ? _.map(tags) : []),
);

const dayPartOptionsExisted = [
  { labelIntl: dateTime.dayPartMorning, value: '1' },
  { labelIntl: dateTime.dayPartDay, value: '2' },
  { labelIntl: dateTime.dayPartEvening, value: '3' },
];

const locationsOptionsSelector = createSelector(
  props => _.get(props, 'locations', []),
  (locations = []) =>
    _.isArray(locations)
      ? locations.map(loc => {
          const address = _.get(loc, 'address.address');
          const placeTitle = _.get(loc, 'place.title');
          return {
            children: (
              <div style={{ paddingLeft: 8 }}>
                {_.isObject(placeTitle) &&
                  !_.isEmpty(placeTitle) && (
                    <b>
                      <Translate value={placeTitle} />
                      <br />
                    </b>
                  )}
                {address}
              </div>
            ),
            value: _.toString(loc.id),
          };
        })
      : [],
);

class CalendarFilter extends React.PureComponent {
  constructor(props) {
    super(props);

    this.state = {
      showTagsModal: false,
      expandedTags: [],
      tagsCheckedBuffer: null,
    };
  }

  updateTagsCheckedBuffer = value => {
    this.setState({
      tagsCheckedBuffer: value,
    });
  };

  showTagsModal = () => {
    this.setState({
      showTagsModal: true,
    });
  };

  hideTagsModal = () => {
    this.setState({
      showTagsModal: false,
      tagsCheckedBuffer: null,
    });
  };

  handleExpandTag = expandedTags => {
    this.setState({
      expandedTags,
    });
  };

  renderCheckboxGroupField = ({ input, options, colorMap }) => {
    const fieldValue = input.value || [];
    const onChange = e => {
      const { value, checked } = e.target;
      const preparedValue =
        input.name === 'formatId' ? _.toNumber(value) : value;
      const newValue = checked
        ? fieldValue.concat(preparedValue)
        : fieldValue.filter(fValue => fValue !== preparedValue);
      input.onChange(newValue);
    };
    return (
      <div>
        {options.map(({ labelIntl, label, value, children }) => (
          <div key={value} styleName="filter__group__checkbox">
            <Checkbox
              name={value}
              value={value}
              checked={fieldValue.includes(value)}
              onChange={onChange}
              label={label}
              labelIntl={labelIntl}
              bgColor={_.get(colorMap, value)}
            >
              {children}
            </Checkbox>
          </div>
        ))}
      </div>
    );
  };

  renderCheckboxGroup({ titleIntl, name, options, colorMap }) {
    return _.isEmpty(options) ? null : (
      <div styleName="filter__group">
        {titleIntl && (
          <div styleName="filter__group__title">
            <FormattedMessage {...titleIntl} />
          </div>
        )}
        <div>
          <Field
            name={name}
            component={this.renderCheckboxGroupField}
            options={options}
            colorMap={colorMap}
          />
        </div>
      </div>
    );
  }

  renderTagsTree = ({ input, expanded, tagsCheckedBuffer }) => {
    const { availableTagsTree } = this.props;
    const checked = tagsCheckedBuffer || input.value || [];
    const onChange = this.updateTagsCheckedBuffer;
    const onSave = () => {
      if (tagsCheckedBuffer) {
        input.onChange(tagsCheckedBuffer);
      }
      this.hideTagsModal();
    };
    return (
      <div>
        <Tree
          nodes={availableTagsTree}
          checked={checked}
          expanded={expanded}
          onCheck={onChange}
          onExpand={this.handleExpandTag}
          labelKey="title"
          valueKey="id"
        />
        <Row style={{ marginTop: 24 }}>
          <Col xs={6}>
            <Button type="success" onClick={onSave} wide>
              <FormattedMessage {...actionsMessages.saveText} />
            </Button>
          </Col>
          <Col xs={6}>
            <Button type="info" onClick={this.hideTagsModal} wide>
              <FormattedMessage {...actionsMessages.cancelText} />
            </Button>
          </Col>
        </Row>
      </div>
    );
  };

  renderTagsList = ({ input }) => {
    const { availableTags } = this.props;
    const checked = _.get(input, 'value') || [];
    const tagsToShow = checked
      .map(id => ({
        title: _.get(availableTags, [id, 'title']),
        id,
      }))
      .slice(0, 5);
    const hiddenTagsCount = _.size(checked) - _.size(tagsToShow);
    return (
      <div>
        <div>
          {tagsToShow.map(({ id, title }) => (
            <span styleName="tag" key={id}>
              #<Translate value={title} />{' '}
            </span>
          ))}
          {hiddenTagsCount > 0 && (
            <FormattedMessage
              {...messages.filterTagsAndMore}
              values={{ count: hiddenTagsCount }}
            />
          )}
        </div>
        <button
          type="button"
          onClick={this.showTagsModal}
          styleName="edit-tags-btn"
        >
          <FormattedMessage {...actionsMessages.select} />
        </button>
      </div>
    );
  };

  renderTags() {
    const tags = tagsSelector(this.props);
    return _.isEmpty(tags) ? null : (
      <div styleName="filter__group">
        <div styleName="filter__group__title">
          <FormattedMessage {...words.tags} />
        </div>
        <div>
          <Field name="tags" component={this.renderTagsList} />
        </div>
      </div>
    );
  }

  renderLocations() {
    const locationsOptions = locationsOptionsSelector(this.props);

    return (
      <div styleName="filter">
        {this.renderCheckboxGroup({
          name: 'locationId',
          options: locationsOptions,
        })}
      </div>
    );
  }

  render() {
    const { formatColorMap, locationsOnly, events } = this.props;
    if (locationsOnly) return this.renderLocations();

    const flattenedEvents = _.flatMap(events);
    const { showTagsModal, expandedTags, tagsCheckedBuffer } = this.state;
    const formatOptions = formatOptionsSelector(this.props);
    const schedulingOptions = schedulingOptionsSelector(this.props);
    const languagesOptions = languagesOptionsSelector(this.props);
    const ageCategoriesOptions = ageCategoriesOptionsSelector(this.props);
    const dayPartOptions = dayPartOptionsExisted.filter(dayPart =>
      eventsHasDayPart(flattenedEvents, +dayPart.value),
    );
    const moreThanOneAvailableFormats =
      _.isArray(formatOptions) && formatOptions.length > 1;
    const moreThanOneAvailableLanguages =
      _.isArray(languagesOptions) && languagesOptions.length > 1;
    const moreThanOneAvailableAgeCategories =
      _.isArray(ageCategoriesOptions) && ageCategoriesOptions.length > 1;
    const moreThanOneAvailableSchedulingType =
      _.isArray(schedulingOptions) && schedulingOptions.length > 1;
    const moreThanOneAvailableDayPart =
      _.isArray(dayPartOptions) && dayPartOptions.length > 1;

    return (
      <div styleName="filter">
        {moreThanOneAvailableFormats &&
          this.renderCheckboxGroup({
            titleIntl: words.formats,
            name: 'formatId',
            options: formatOptions,
            colorMap: formatColorMap,
          })}

        {moreThanOneAvailableSchedulingType &&
          this.renderCheckboxGroup({
            titleIntl: words.scheduling,
            name: 'schedulingType',
            options: schedulingOptions,
          })}

        {moreThanOneAvailableDayPart &&
          this.renderCheckboxGroup({
            titleIntl: phrases.partOfTheDay,
            name: 'dayPart',
            options: dayPartOptions,
          })}

        {moreThanOneAvailableLanguages &&
          this.renderCheckboxGroup({
            titleIntl: words.languages,
            name: 'languages',
            options: languagesOptions,
          })}

        {moreThanOneAvailableAgeCategories &&
          this.renderCheckboxGroup({
            titleIntl: phrases.ageCategories,
            name: 'ageCategories',
            options: _.sortBy(ageCategoriesOptions, 'order'),
          })}

        {this.renderTags()}

        <Modal
          titleIntl={actionsMessages.selectTags}
          size="tiny"
          show={showTagsModal}
          hideModal={this.hideTagsModal}
        >
          <Field
            name="tags"
            component={this.renderTagsTree}
            expanded={expandedTags}
            tagsCheckedBuffer={tagsCheckedBuffer}
          />
        </Modal>
      </div>
    );
  }
}

CalendarFilter.propTypes = propTypes;
CalendarFilter.defaultProps = defaultProps;

export default reduxForm({
  form: 'calendarFilter',
  enableReinitialize: false,
  destroyOnUnmount: false,
})(CalendarFilter);
