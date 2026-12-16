/**
 * EmbeddedEventsViewSidebar
 */

import React from 'react';
import PropTypes from 'prop-types';
import { FormattedMessage } from 'react-intl';
import { Field } from 'redux-form';
import _ from 'lodash';

import PoweredBy from 'components/PoweredBy';
import { actionsMessages } from 'commonMessages';
import { PlaceSelectField } from 'containers/PlaceSelect';
import EventsViewMap from 'components/EventsViewMap';
import FormatCheckboxes from 'components/FormatCheckboxes';
import TagsCheckboxTree from 'containers/TagsCheckboxTree';
import { words, phrases } from 'commonMessages';
import './styles.scss';

const propTypes = {
  tags: PropTypes.array,
  formats: PropTypes.array,
  points: PropTypes.arrayOf(PropTypes.object),
  onAddCityClick: PropTypes.func,
  pushTo: PropTypes.func,
  selectedCity: PropTypes.object,
  uiConfig: PropTypes.oneOfType([PropTypes.bool, PropTypes.object]),
};
const defaultProps = {
  tags: [],
  formats: [],
  points: [],
  onAddCityClick: _.noop,
  pushTo: _.noop,
  selectedCity: null,
  uiConfig: false,
};

const getUIConfigVal = (uiConfig, prop) => {
  return _.isBoolean(uiConfig) || _.get(uiConfig, prop, true);
};

class EmbeddedEventsViewSidebar extends React.PureComponent {
  renderFormatCheckboxes = ({ input }) => {
    const { formats } = this.props;
    const checked = input.value || [];
    const onChange = input.onChange;

    return (
      <FormatCheckboxes
        customFormatsTree={formats}
        checked={checked}
        onChange={onChange}
      />
    );
  };

  renderTagsCheckboxes = ({ input }) => {
    const { tags } = this.props;
    const checked = input.value || [];
    const onChange = input.onChange;

    return (
      <TagsCheckboxTree
        customTagsTree={tags}
        checked={checked}
        onChange={onChange}
      />
    );
  };

  render() {
    const {
      points,
      onAddCityClick,
      pushTo,
      selectedCity,
      uiConfig,
    } = this.props;
    const showTags = getUIConfigVal(uiConfig, 'showTags');
    const showFormats = getUIConfigVal(uiConfig, 'showFormats');
    const showMap = getUIConfigVal(uiConfig, 'showMap');
    const showPlaces = getUIConfigVal(uiConfig, 'showPlaces');
    const showCities = getUIConfigVal(uiConfig, 'showCities');

    return (
      <div styleName="sidebar">
        {showMap && (
          <div styleName="map">
            <EventsViewMap
              points={points}
              onAddCityClick={onAddCityClick}
              pushTo={pushTo}
              selectedCity={selectedCity}
              showCities={showCities}
              showSearchButton
            />
          </div>
        )}

        {showPlaces && (
          <div styleName="place-select">
            <Field
              name="placeId"
              placeholder={
                <FormattedMessage {...actionsMessages.selectPlace} />
              }
              className="with-place-icon"
              searchIcon={false}
              clearable={false}
              component={PlaceSelectField}
              multi={false}
              simpleValue
            />
          </div>
        )}

        <div styleName="checkboxes">
          {showFormats && (
            <Field name="formatId" component={this.renderFormatCheckboxes} />
          )}

          {showTags && (
            <div styleName="tags-checkbox-group">
              <div styleName="tags-checkbox-group__title">
                <FormattedMessage {...words.tags} />
              </div>
              <Field name="tags" component={this.renderTagsCheckboxes} />
            </div>
          )}
        </div>
        <PoweredBy
          link="https://solutions.evt.life/affiche.html"
          message={phrases.eventifyAffiche}
        />
      </div>
    );
  }
}

EmbeddedEventsViewSidebar.propTypes = propTypes;
EmbeddedEventsViewSidebar.defaultProps = defaultProps;

export default EmbeddedEventsViewSidebar;
