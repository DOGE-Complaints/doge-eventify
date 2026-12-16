import React from 'react';
import PropTypes from 'prop-types';
import { connect } from 'react-redux';
import { reduxForm, Field } from 'redux-form';

import { makeSelectToken } from 'services/api/selectors';
import { phrases, words } from 'commonMessages';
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

const AdminEventsViewForm = reduxForm({
  form: 'adminEventsTable',
})(Form);

class EventsBar extends React.Component {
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

  render() {
    return (
      <div styleName="filter-header">
        <div styleName="filter-header__cell">
          <AdminEventsViewForm
            onSubmit={this.handleFormSubmit}
            onChange={this.handleFormChange}
          >
            <FilterToolBar onRequestUpdate={this.handleUpdate}>
              <FilterToolBarSearch
                name="searchQuery"
                placeholderIntl={phrases.titleAndDescription}
              />
              <FilterToolBarPeriod />
              <FilterToolBarSelectbox
                name="createdBy"
                labelIntl={phrases.createdBy}
                selectboxValues={selectboxValues}
                loadOptions={this.loadOptions}
              />
              <FilterToolBarDropdown
                triggerLabelIntl={words.status}
                fieldName="status"
                emptyValue={[]}
              >
                <Field name="status" component={StatusCheckboxes} />
              </FilterToolBarDropdown>
              <FilterToolBarSelectbox
                name="city"
                labelIntl={words.city}
                selectboxValues={selectboxValues}
                loadOptions={this.loadOptions}
              />
              <FilterToolBarSelectbox
                name="country"
                labelIntl={words.country}
                selectboxValues={selectboxValues}
                loadOptions={this.loadOptions}
              />
              <FilterToolBarSelectbox
                name="organiserId"
                labelIntl={words.organiser}
                selectboxValues={selectboxValues}
                loadOptions={this.loadOptions}
              />
            </FilterToolBar>
          </AdminEventsViewForm>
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
  }
}

EventsBar.propTypes = propTypes;
EventsBar.defaultProps = defaultProps;

function mapStateToProps(state) {
  return {
    token: tokenSelector(state),
  };
}

export default connect(mapStateToProps)(EventsBar);
