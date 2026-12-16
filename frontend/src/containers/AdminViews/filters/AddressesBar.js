import React from 'react';
import PropTypes from 'prop-types';
import { connect } from 'react-redux';
import { reduxForm } from 'redux-form';

import { makeSelectToken } from 'services/api/selectors';
import { phrases, words } from 'commonMessages';
import Form from 'components/Form';
import FilterToolBar, {
  FilterToolBarSearch,
  FilterToolBarSelectbox,
} from 'components/FilterToolBar';
import { Paging } from './components';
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

const AdminAddressesViewForm = reduxForm({
  form: 'adminAddressesTable',
})(Form);

class AddressesBar extends React.Component {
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
          <AdminAddressesViewForm
            onSubmit={this.handleFormSubmit}
            onChange={this.handleFormChange}
          >
            <FilterToolBar
              onRequestUpdate={this.handleUpdate}
              showToolbarButtons={this.props.showToolbarButtons}
              onButtonClick={this.props.onButtonClick}
              showDeleteButton
            >
              <FilterToolBarSearch
                name="searchQuery"
                placeholderIntl={words.search}
              />
            </FilterToolBar>
          </AdminAddressesViewForm>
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
          <AdminAddressesViewForm
            onSubmit={this.handleFormSubmit}
            onChange={this.handleFormChange}
          >
            <FilterToolBar onRequestUpdate={this.handleUpdate}>
              <FilterToolBarSearch
                name="searchQuery"
                placeholderIntl={words.search}
              />
              <FilterToolBarSelectbox
                name="country"
                labelIntl={words.country}
                selectboxValues={selectboxValues}
                loadOptions={this.loadOptions}
              />
              <FilterToolBarSelectbox
                name="city"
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
            </FilterToolBar>
          </AdminAddressesViewForm>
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

AddressesBar.propTypes = propTypes;
AddressesBar.defaultProps = defaultProps;

function mapStateToProps(state) {
  return {
    token: tokenSelector(state),
  };
}

export default connect(mapStateToProps)(AddressesBar);
