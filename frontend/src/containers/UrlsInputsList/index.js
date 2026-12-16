/**
 *
 * UrlsInputsList
 */

import PropTypes from 'prop-types';

import React from 'react';
import { createSelector } from 'reselect';
import { connect } from 'react-redux';
import _ from 'lodash';

import InputsList from 'components/InputsList';
import { urlActions } from 'services/api/actions';
import {
  makeSelectUrls,
  makeSelectActiveOrganiserId,
} from 'services/api/selectors';
import { url as urlValidator } from 'utils/validator';
import { actionsMessages } from 'commonMessages';

const propTypes = {
  createUrl: PropTypes.func.isRequired,
  loadUrls: PropTypes.func.isRequired,
  updateUrl: PropTypes.func.isRequired,
  deleteUrl: PropTypes.func.isRequired,
  urls: PropTypes.array.isRequired,
  // onChange: PropTypes.func.isRequired,

  disabled: PropTypes.bool,
  activeOrganiserId: PropTypes.oneOfType([PropTypes.number, PropTypes.string]),
  checked: PropTypes.arrayOf(PropTypes.number),
};

const defaultProps = {
  disabled: false,
  activeOrganiserId: null,
  fieldName: 'urlsChecked',
  checked: null,
};

export class UrlsInputsList extends React.PureComponent {
  UNSAFE_componentWillMount() {
    this.props.loadUrls();
  }

  UNSAFE_componentWillReceiveProps(nextProps) {
    if (nextProps.activeOrganiserId !== this.props.activeOrganiserId) {
      this.props.loadUrls();
    }
  }

  handleUpdateUrl = item => {
    this.props.updateUrl(item.id, {
      url: item.url || item.value,
    });
  };

  render() {
    const { urls, createUrl, deleteUrl, disabled } = this.props;
    return (
      <InputsList
        items={urls}
        validateItem={urlValidator}
        onCreateItem={createUrl}
        onUpdateItem={this.handleUpdateUrl}
        onDeleteItem={deleteUrl}
        disabled={disabled}
        addButtonIntl={actionsMessages.addLink}
        valueKey="url"
      />
    );
  }
}

UrlsInputsList.propTypes = propTypes;
UrlsInputsList.defaultProps = defaultProps;

const urlsSelector = createSelector(makeSelectUrls(), urls =>
  _.map(urls, ({ id, url }) => ({ id, url })),
);

function mapStateToProps(state) {
  return {
    urls: urlsSelector(state),
    activeOrganiserId: makeSelectActiveOrganiserId()(state),
  };
}

function mapDispatchToProps(dispatch) {
  return {
    loadUrls: () => dispatch(urlActions.load()),
    createUrl: ({ url }) => dispatch(urlActions.create({ url })),
    updateUrl: (id, data) => dispatch(urlActions.update(id, data)),
    deleteUrl: id => dispatch(urlActions.delete(id)),
  };
}

export default connect(mapStateToProps, mapDispatchToProps)(UrlsInputsList);
