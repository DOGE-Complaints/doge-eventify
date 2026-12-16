/**
 * EventsViewSidebar
 */

import PropTypes from 'prop-types';

import React from 'react';
import { injectIntl, intlShape, FormattedMessage } from 'react-intl';
import { Field } from 'redux-form';
import _ from 'lodash';

import { PlaceSelectField } from 'containers/PlaceSelect';
import EventsViewMap from 'components/EventsViewMap';
import FormatCheckboxes from 'components/FormatCheckboxes';
import TagsCheckboxTree from 'containers/TagsCheckboxTree';
import { actionsMessages, words } from 'commonMessages';
import './styles.scss';

const propTypes = {
  intl: intlShape.isRequired,

  points: PropTypes.arrayOf(PropTypes.object),
  onAddCityClick: PropTypes.func,
  pushTo: PropTypes.func,
};

const defaultProps = {
  points: [],
  onAddCityClick: _.noop,
  pushTo: _.noop,
};

class EventsViewSidebar extends React.PureComponent {
  constructor(props) {
    super(props);

    this.state = {};
  }

  renderFormatCheckboxes = ({ input }) => {
    const checked = input.value || [];
    const onChange = input.onChange;
    return <FormatCheckboxes checked={checked} onChange={onChange} />;
  };

  renderTagsCheckboxes = ({ input }) => {
    const checked = input.value || [];
    const onChange = input.onChange;
    return <TagsCheckboxTree checked={checked} onChange={onChange} />;
  };

  render() {
    return (
      <div styleName="sidebar">
        <div styleName="map">
          <EventsViewMap
            points={this.props.points}
            onAddCityClick={this.props.onAddCityClick}
            pushTo={this.props.pushTo}
            selectedCity={this.props.selectedCity}
            showSearchButton
          />
        </div>

        <div styleName="place-select">
          <Field
            name="placeId"
            placeholder={this.props.intl.formatMessage(
              actionsMessages.selectPlace,
            )}
            className="with-place-icon"
            searchIcon={false}
            clearable={false}
            component={PlaceSelectField}
            mapBounds={this.state.mapBounds}
            multi={false}
            simpleValue
          />
        </div>

        <div styleName="checkboxes">
          <Field name="formatId" component={this.renderFormatCheckboxes} />

          <div styleName="tags-checkbox-group">
            <div styleName="tags-checkbox-group__title">
              <FormattedMessage {...words.tags} />
            </div>
            <Field name="tags" component={this.renderTagsCheckboxes} />
          </div>
        </div>
      </div>
    );
  }
}

EventsViewSidebar.propTypes = propTypes;
EventsViewSidebar.defaultProps = defaultProps;

export default injectIntl(EventsViewSidebar);
