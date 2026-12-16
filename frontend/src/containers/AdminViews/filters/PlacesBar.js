import React from 'react';
import PropTypes from 'prop-types';
import { connect } from 'react-redux';
import { reduxForm, Field } from 'redux-form';
import { FormattedMessage } from 'react-intl';

import { makeSelectToken } from 'services/api/selectors';
import { phrases, words, actionsMessages } from 'commonMessages';

import Form from 'components/Form';
import FilterToolBar, {
  FilterToolBarSearch,
  FilterToolBarPeriod,
  FilterToolBarDropdown,
  FilterToolBarSelectbox,
} from 'components/FilterToolBar';
import { StatusCheckboxes, Paging } from './components';
import { loadSelectboxOptions } from './requests';
import { selectboxValues } from './constants';

import './styles.scss';

const propTypes = {
  token: PropTypes.string,
  onUpdate: PropTypes.func,
  pagingData: PropTypes.object,
};

const defaultProps = {
  token: null,
  onUpdate: null,
  pagingData: {},
};

const tokenSelector = makeSelectToken();

const AdminPlacesViewForm = reduxForm({
  form: 'adminPlacesTable',
})(Form);

const periodNames = {
  dateFrom: 'publishedDateFrom',
  dateTo: 'publishedDateTo',
  showSpecificDates: 'publishedShowSpecificDates',
  specificDates: 'publishedSpecificDates',
  noEndDate: 'publishedNoEndDate',
  noStartDate: 'publishedNoStartDate',
};

class PlacesBar extends React.Component {
  constructor(props) {
    super(props);

    this.state = {
      formValues: {},
    };
  }

  handleFormChange = values => {
    this.setState({
      formValues: values,
    });
  };

  handleFormSubmit = values => {
    this.setState({
      formValues: values,
    });
  };

  handleUpdate = () => {
    this.props.onUpdate({ formValues: this.state.formValues });
  };

  handlePagingButtonClick = e => {
    const dir = e.target.value;
    const newPage = this.props.pagingData.page + (dir === 'back' ? -1 : 1);

    this.props.onUpdate({ page: newPage });
  };

  loadOptions = (value, name) => {
    const token = this.props.token;
    return loadSelectboxOptions(value, name, token);
  };

  renderToolbarWithButtons = () => {
    return (
      <div styleName="filter-header">
        <div styleName="filter-header__cell">
          <AdminPlacesViewForm
            onSubmit={this.handleFormSubmit}
            onChange={this.handleFormChange}
          >
            <FilterToolBar
              onRequestUpdate={this.handleUpdate}
              showToolbarButtons={this.props.showToolbarButtons}
              onButtonClick={this.props.onButtonClick}
              showPublishButton
              showDeleteButton
            >
              <FilterToolBarSearch
                name="searchQuery"
                placeholderIntl={words.search}
              />
            </FilterToolBar>
          </AdminPlacesViewForm>
        </div>
        <Paging
          currentPage={this.props.pagingData.page}
          limit={this.props.pagingData.limit}
          count={this.props.pagingData.count}
          totalPages={this.props.pagingData.totalPages}
          totalItems={this.props.pagingData.totalItems}
          handlePagingButtonClick={this.handlePagingButtonClick}
        />
      </div>
    );
  };

  renderToolbarWithoutButtons = () => {
    return (
      <div styleName="filter-header">
        <div styleName="filter-header__cell">
          <AdminPlacesViewForm
            onSubmit={this.handleFormSubmit}
            onChange={this.handleFormChange}
          >
            <FilterToolBar onRequestUpdate={this.handleUpdate}>
              <FilterToolBarSearch
                name="searchQuery"
                placeholderIntl={words.search}
              />
              <FilterToolBarSelectbox
                name="cityId"
                labelIntl={words.city}
                selectboxValues={selectboxValues}
                loadOptions={this.loadOptions}
              />
              <FilterToolBarSelectbox
                name="organiser"
                labelIntl={words.organiser}
                selectboxValues={selectboxValues}
                loadOptions={this.loadOptions}
              />
              <FilterToolBarPeriod labelIntl={phrases.createdAt} />
              <FilterToolBarSelectbox
                name="publishedBy"
                labelIntl={phrases.publishedBy}
                selectboxValues={selectboxValues}
                loadOptions={this.loadOptions}
              />
              <FilterToolBarPeriod
                labelIntl={phrases.publishedAt}
                fieldNames={periodNames}
              />
              <FilterToolBarDropdown
                triggerLabelIntl={words.status}
                fieldName="status"
                emptyValue={[]}
              >
                <Field name="status" component={StatusCheckboxes} />
              </FilterToolBarDropdown>
            </FilterToolBar>
          </AdminPlacesViewForm>
        </div>
        <Paging
          currentPage={this.props.pagingData.page}
          limit={this.props.pagingData.limit}
          count={this.props.pagingData.count}
          totalPages={this.props.pagingData.totalPages}
          totalItems={this.props.pagingData.totalItems}
          handlePagingButtonClick={this.handlePagingButtonClick}
        />
      </div>
    );
  };

  render() {
    return this.props.showToolbarButtons
      ? this.renderToolbarWithButtons()
      : this.renderToolbarWithoutButtons();
  }
}

PlacesBar.propTypes = propTypes;
PlacesBar.defaultProps = defaultProps;

function mapStateToProps(state) {
  return {
    token: tokenSelector(state),
  };
}

export default connect(mapStateToProps)(PlacesBar);
