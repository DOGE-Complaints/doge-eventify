/**
 *
 * VideoUrlsInputsList
 */

import PropTypes from 'prop-types';

import React from 'react';
import { createSelector } from 'reselect';
import { connect } from 'react-redux';
import _ from 'lodash';

import InputsList from 'components/InputsList';
import { videoUrlsActions } from 'services/api/actions';
import {
  makeSelectVideoUrls,
  makeSelectActiveOrganiserId,
} from 'services/api/selectors';
import { videoUrl as videUrlValidator } from 'utils/validator';
import { actionsMessages } from 'commonMessages';

const propTypes = {
  createUrl: PropTypes.func.isRequired,
  loadUrls: PropTypes.func.isRequired,
  updateUrl: PropTypes.func.isRequired,
  deleteUrl: PropTypes.func.isRequired,
  urls: PropTypes.array.isRequired,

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

export class VideoUrlsInputsList extends React.PureComponent {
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
      url: item.url,
    });
  };

  render() {
    const { urls, createUrl, deleteUrl, disabled } = this.props;
    return (
      <InputsList
        items={urls}
        validateItem={videUrlValidator}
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

VideoUrlsInputsList.propTypes = propTypes;
VideoUrlsInputsList.defaultProps = defaultProps;

const urlsSelector = createSelector(makeSelectVideoUrls(), (urls = {}) =>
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
    loadUrls: () => dispatch(videoUrlsActions.load()),
    createUrl: ({ url }) => dispatch(videoUrlsActions.create({ url })),
    updateUrl: (id, data) => dispatch(videoUrlsActions.update(id, data)),
    deleteUrl: id => dispatch(videoUrlsActions.delete(id)),
  };
}

export default connect(mapStateToProps, mapDispatchToProps)(
  VideoUrlsInputsList,
);
