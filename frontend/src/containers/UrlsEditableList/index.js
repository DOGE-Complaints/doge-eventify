/**
 *
 * UrlsEditableList
 */

import PropTypes from 'prop-types';

import React from 'react';
import { createSelector } from 'reselect';
import { connect } from 'react-redux';
import { injectIntl, intlShape } from 'react-intl';
import _ from 'lodash';

import EditableList from 'components/EditableList';
import { urlActions } from 'services/api/actions';
import {
  makeSelectUrls,
  makeSelectActiveOrganiserId,
} from 'services/api/selectors';
import { url as urlValidator } from 'utils/validator';
import { UrlTypesEnum } from 'core/evt-enums';
import messages from './messages';

const propTypes = {
  intl: intlShape.isRequired,
  createUrl: PropTypes.func.isRequired,
  loadUrls: PropTypes.func.isRequired,
  updateUrl: PropTypes.func.isRequired,
  deleteUrl: PropTypes.func.isRequired,
  urls: PropTypes.array.isRequired,
  onChange: PropTypes.func.isRequired,

  disabled: PropTypes.bool,
  activeOrganiserId: PropTypes.oneOfType([PropTypes.number, PropTypes.string]),
  checked: PropTypes.arrayOf(PropTypes.number),
  autoCheckAllUrls: PropTypes.bool,
  onDelete: PropTypes.func,
};

const defaultProps = {
  disabled: false,
  activeOrganiserId: null,
  fieldName: 'urlsChecked',
  checked: null,
  autoCheckAllUrls: false,
  onDelete: null,
};

export class UrlsEditableList extends React.PureComponent {
  UNSAFE_componentWillMount() {
    this.props.loadUrls();
  }

  UNSAFE_componentWillReceiveProps(nextProps) {
    if (nextProps.activeOrganiserId !== this.props.activeOrganiserId) {
      this.props.loadUrls();
    }

    if (
      !_.isEqual(nextProps.urls, this.props.urls) &&
      nextProps.autoCheckAllUrls
    ) {
      const newUrlsIds = _.difference(
        _.map(nextProps.urls, 'id'),
        _.map(this.props.urls, 'id'),
      );
      const newChecked = _.uniq(this.props.checked.concat(newUrlsIds));
      this.props.onChange(newChecked);
    }
  }

  handleCreateUrl = ({ value }) => {
    const { checked, onChange, createUrl } = this.props;

    createUrl({ value }).then(({ payload }) => {
      const newItemId = _.get(payload, ['rawResponse', 'id'], null);
      if (newItemId) {
        onChange([...checked, newItemId]);
      }
    });
  };

  handleUpdateUrl = item => {
    this.props.updateUrl(item.id, {
      url: item.value,
    });
  };

  handleDeleteUrl = id => {
    const { deleteUrl, onChange, onDelete } = this.props;

    deleteUrl(id).then(() => {
      if (_.isFunction(onDelete)) onDelete(id);

      const { urls, checked } = this.props;
      const urlsIds = _.map(urls, 'id');
      const checkedIds = _.isArray(checked) ? checked : urlsIds;

      onChange(_.without(checkedIds, id));
    });
  };

  render() {
    const { intl, checked, urls, onChange, disabled } = this.props;
    const urlsIds = _.map(urls, 'id');
    const checkedIds = _.isArray(checked) ? checked : urlsIds;
    const newUrlInputPlaceholder = intl.formatMessage(
      messages.newUrlPlaceholder,
    );
    return (
      <EditableList
        items={urls}
        checkedIds={checkedIds}
        validateItem={urlValidator}
        newItemInputPlaceholder={newUrlInputPlaceholder}
        onCreateItem={this.handleCreateUrl}
        onUpdateItem={this.handleUpdateUrl}
        onDeleteItem={this.handleDeleteUrl}
        onItemCheckboxChange={onChange}
        disabled={disabled}
      />
    );
  }
}

UrlsEditableList.propTypes = propTypes;
UrlsEditableList.defaultProps = defaultProps;

const urlsSelector = createSelector(makeSelectUrls(), urls =>
  _.filter(
    urls,
    ({ type }) => UrlTypesEnum.of(type) !== UrlTypesEnum.EXTERNAL_SIGNUP,
  ).map(({ id, url }) => ({ id, value: url })),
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
    createUrl: ({ value }) => dispatch(urlActions.create({ url: value })),
    updateUrl: (id, data) => dispatch(urlActions.update(id, data)),
    deleteUrl: id => dispatch(urlActions.delete(id)),
  };
}

export default connect(mapStateToProps, mapDispatchToProps)(
  injectIntl(UrlsEditableList),
);
