import React from 'react';
import PropTypes from 'prop-types';
import { connect } from 'react-redux';
import { reduxForm, Field } from 'redux-form';
import { FormattedMessage } from 'react-intl';
import _ from 'lodash';

import { withTranslate } from 'containers/Translate';
import { makeSelectToken, makeSelectUserIsAdmin } from 'services/api/selectors';
import { dateTime, words, actionsMessages } from 'commonMessages';
import Form from 'components/Form';
import Link from 'containers/Link';
import Icon from 'components/Icon';
import FilterToolBar, {
  FilterToolBarPeriod,
  FilterToolBarDropdown,
  FilterToolBarSelectbox,
} from 'components/FilterToolBar';
import { eventActions } from 'services/api/actions';

import { StatusCheckboxes, Paging } from './components';
import { loadSelectboxOptions } from './requests';
import { selectboxValues } from './constants';
import messages from '../messages';
import styles from './styles.scss';

const propTypes = {
  translate: PropTypes.func.isRequired,
  loadEventSuggestions: PropTypes.func.isRequired,
  onUpdate: PropTypes.func.isRequired,
  loadByPage: PropTypes.func.isRequired,
  onButtonClick: PropTypes.func.isRequired,

  token: PropTypes.string,
  pagingData: PropTypes.object,
  organisers: PropTypes.array,
  locations: PropTypes.array,
  userIsAdmin: PropTypes.bool,
};

const defaultProps = {
  token: null,
  pagingData: {},
  organisers: [],
  locations: [],
  userIsAdmin: false,
};

const TicketSettingsFilterForm = reduxForm({
  form: 'ticketSettingsFilter',
})(Form);

const periodNames = {
  dateFrom: 'dateFrom',
  dateTo: 'dateTo',
  showSpecificDates: 'showSpecificDates',
  specificDates: 'specificDates',
  noEndDate: 'noEndDate',
  noStartDate: 'noStartDate',
};

class PlacesBar extends React.Component {
  handlePagingButtonClick = e => {
    const dir = e.target.value;
    const newPage = this.props.pagingData.page + (dir === 'back' ? -1 : 1);

    this.props.loadByPage(newPage);
  };

  loadOptions = (value, name) => {
    const { token, organisers } = this.props;
    const organisersIds = _.map(organisers, 'id');

    if (name === 'event')
      return this.loadEventSuggestions(value, organisersIds);

    return loadSelectboxOptions(value, name, token, organisersIds);
  };

  loadEventSuggestions(value = '', organisersIds = []) {
    const { loadEventSuggestions, translate } = this.props;
    const filter = `organiserId:in:${organisersIds.join(' ')}`;

    if (value.trim().length > 2) {
      return loadEventSuggestions(value, { filter }).then(
        ({ payload, error }) => {
          if (error) return [];
          const suggestions =
            payload.length > 7 ? _.slice(payload, 0, 7) : payload;

          return _.map(suggestions, suggestion => ({
            ...suggestion,
            id: suggestion.eventId,
            title: _.replace(translate(suggestion.title), /[❶❷]/g, ''),
          }));
        },
      );
    }
  }

  getTranslatedOrganisers = () => {
    const { organisers, translate } = this.props;

    return _.isArray(organisers)
      ? _.map(organisers, organiser => ({
          ...organiser,
          title: translate(organiser.title),
          description: translate(organiser.description),
        }))
      : [];
  };

  getTranslatedLocations = () => {
    const { locations, translate } = this.props;

    return _.isArray(locations)
      ? _.map(locations, location => {
          const address = _.get(location, ['address', 'address'], '');
          const place = _.get(location, 'place', null);
          const placeTitle = place ? translate(place.title) : null;

          return {
            id: location.id,
            address,
            place: placeTitle,
          };
        })
      : [];
  };

  renderOrganiserSelectbox = () => {
    const { userIsAdmin } = this.props;

    return userIsAdmin ? (
      <FilterToolBarSelectbox
        name="organiser"
        labelIntl={words.organiser}
        selectboxValues={selectboxValues}
        loadOptions={this.loadOptions}
      />
    ) : (
      <FilterToolBarSelectbox
        name="organiser"
        labelIntl={words.organiser}
        selectboxValues={{
          organiser: {
            labelSelector: o => o.title,
          },
        }}
        options={this.getTranslatedOrganisers()}
        searchKeys={['title', 'description']}
      />
    );
  };

  renderRightNavSection = () => {
    const { pagingData } = this.props;

    return (
      <div styleName="right-nav-section">
        <Link to="/open-bookings" styleName="button-with-icon">
          <Icon name="plus" fontSize="16px" containerClassName={styles.icon} />
          <FormattedMessage {...messages.openNewBookings} />
        </Link>
        <Paging
          currentPage={pagingData.page}
          limit={pagingData.limit}
          count={pagingData.count}
          totalPages={pagingData.totalPages}
          totalItems={pagingData.totalItems}
          handlePagingButtonClick={this.handlePagingButtonClick}
        />
      </div>
    );
  };

  renderToolbarWithButtons = () => {
    const { onButtonClick } = this.props;

    return (
      <div styleName="filter-header">
        <div styleName="filter-header__buttons">
          <button type="button" styleName="button-with-icon" onClick={() => {}}>
            <Icon name="pen" fontSize="16px" containerClassName={styles.icon} />
            <FormattedMessage {...messages.editRegistrationForms} />
          </button>
          <button
            type="button"
            styleName="button-with-icon"
            value="changeCapacity"
            onClick={onButtonClick}
          >
            <Icon
              name="person"
              fontSize="20px"
              containerClassName={styles.icon}
            />
            <FormattedMessage {...actionsMessages.changeCapacity} />
          </button>
          <button
            type="button"
            styleName="button-with-icon"
            value="pause"
            onClick={onButtonClick}
          >
            <Icon
              name="pause"
              fontSize="20px"
              containerClassName={styles.icon}
            />
            <FormattedMessage {...actionsMessages.holdBooking} />
          </button>
          <button
            type="button"
            styleName="button-with-icon"
            value="delete"
            onClick={onButtonClick}
          >
            <Icon
              name="trash-alt"
              fontSize="16px"
              containerClassName={styles.icon}
            />
            <FormattedMessage {...actionsMessages.deleteText} />
          </button>
        </div>

        {this.renderRightNavSection()}
      </div>
    );
  };

  renderToolbarWithoutButtons = () => {
    const { onUpdate } = this.props;
    return (
      <div styleName="filter-header">
        <div styleName="filter-header__cell">
          <TicketSettingsFilterForm>
            <FilterToolBar onRequestUpdate={onUpdate} withRefresh={false}>
              <FilterToolBarSelectbox
                name="event"
                labelIntl={words.event}
                selectboxValues={selectboxValues}
                loadOptions={this.loadOptions}
              />
              <FilterToolBarSelectbox
                name="location"
                labelIntl={words.location}
                selectboxValues={selectboxValues}
                options={this.getTranslatedLocations()}
                searchKeys={['address', 'place']}
              />
              <FilterToolBarPeriod
                labelIntl={dateTime.period}
                fieldNames={periodNames}
              />
              {this.renderOrganiserSelectbox()}
              <FilterToolBarDropdown
                triggerLabelIntl={words.status}
                fieldName="status"
                emptyValue={[]}
              >
                <Field name="status" component={StatusCheckboxes} />
              </FilterToolBarDropdown>
            </FilterToolBar>
          </TicketSettingsFilterForm>
        </div>

        {this.renderRightNavSection()}
      </div>
    );
  };

  render() {
    const { showToolbarButtons } = this.props;

    return showToolbarButtons
      ? this.renderToolbarWithButtons()
      : this.renderToolbarWithoutButtons();
  }
}

PlacesBar.propTypes = propTypes;
PlacesBar.defaultProps = defaultProps;

function mapStateToProps(state) {
  return {
    token: makeSelectToken()(state),
    userIsAdmin: makeSelectUserIsAdmin()(state),
  };
}

function mapDispatchToProps(dispatch) {
  return {
    loadEventSuggestions: (...args) =>
      dispatch(eventActions.searchAutosuggest(...args)),
  };
}

export default connect(mapStateToProps, mapDispatchToProps)(
  withTranslate(PlacesBar),
);
