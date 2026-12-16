/**
 *
 * UrlsSelect
 */

import PropTypes from 'prop-types';

import React from 'react';
import { connect } from 'react-redux';
import { FormattedMessage } from 'react-intl';
import { createSelector } from 'reselect';
import blacklist from 'blacklist';
import { noop, has, toString, isEqual } from 'lodash';
import Immutable from 'seamless-immutable';
import isURL from 'validator/lib/isURL';

import Button from 'components/Button';
import { Row, Col } from 'components/Grid';
import Select from 'components/Select';
import Modal from 'components/Modal';
import { urlActions } from 'services/api/actions';
import {
  makeSelectUrls,
  makeSelectActiveOrganiserId,
} from 'services/api/selectors';
import { actionsMessages } from 'commonMessages';
import ManageLinksForm from './Form';

const propTypes = {
  value: PropTypes.any,
  onChange: PropTypes.func,
  urls: PropTypes.object,
  options: PropTypes.array,
  createUrl: PropTypes.func.isRequired,
  loadUrls: PropTypes.func.isRequired,
  updateUrl: PropTypes.func.isRequired,
  deleteUrl: PropTypes.func.isRequired,
  activeOrganiserId: PropTypes.oneOfType([PropTypes.number, PropTypes.string]),
};

const defaultProps = {
  urls: Immutable.from({}),
  options: Immutable.from([]),
  value: null,
  onChange: noop,
};

export class UrlsSelect extends React.PureComponent {
  constructor(props) {
    super(props);

    this.state = {
      modalOpen: false,
      selectIsLoading: false,
    };
    this.optionButtonProps = {
      onSelect: this.openModal,
      render: () => <span>Manage links</span>,
    };
  }

  UNSAFE_componentWillMount() {
    this.props.loadUrls();
  }

  UNSAFE_componentWillReceiveProps(nextProps) {
    if (nextProps.activeOrganiserId !== this.props.activeOrganiserId) {
      this.props.loadUrls();
    }
    if (!isEqual(nextProps.urls, this.props.urls)) {
      const newVal = this.props.value
        .filter(option => has(nextProps.urls, option.id))
        .map(option => option.set('label', nextProps.urls[option.id].url));
      this.props.onChange(newVal);
    }
  }

  openModal = () => {
    this.setState({
      modalOpen: true,
    });
  };

  closeModal = () => {
    this.setState({
      modalOpen: false,
    });
  };

  renderModal() {
    const { urls, createUrl, updateUrl, deleteUrl } = this.props;
    return (
      <Modal
        title="Manage links"
        hideModal={this.closeModal}
        show={this.state.modalOpen}
        size="large"
      >
        <ManageLinksForm
          urls={urls}
          initialValues={urls}
          updateUrl={updateUrl}
          deleteUrl={deleteUrl}
          onSubmit={createUrl}
          onSubmitSuccess={(result, dispatch, form) => form.reset}
          enableReinitialize
        />
        <Row end="xs" style={{ paddingTop: 16 }}>
          <Col xs={6} sm={2}>
            <Button type="info" onClick={this.closeModal} wide>
              <FormattedMessage {...actionsMessages.closeText} />
            </Button>
          </Col>
        </Row>
      </Modal>
    );
  }

  newOptionCreator = ({ label, labelKey, valueKey }) => ({
    [labelKey]: label,
    [valueKey]: label,
  });

  isValidNewOption = ({ label }) => isURL(toString(label));

  onNewOptionClick = option => {
    const { value, onChange } = this.props;
    this.props.createUrl({ url: option.label }).then(resp => {
      if (!resp.error) {
        const newUrl = resp.payload.entities.urls[resp.payload.result];
        onChange(value.concat([{ id: newUrl.id, label: newUrl.url }]));
      }
      this.setState({
        selectIsLoading: false,
      });
    });
    this.setState({
      selectIsLoading: true,
    });
  };

  promptTextCreator(label) {
    return `Create url ${label}`;
  }

  render() {
    const { options, selectValue, ...restProps } = this.props;
    const restSelectProps = blacklist(
      restProps,
      'createUrl',
      'loadUrls',
      'updateUrl',
      'deleteUrl',
    );

    return (
      <div>
        <Select
          {...restSelectProps}
          options={options}
          optionButton={this.optionButtonProps}
          valueKey="id"
          searchable
          multi
          value={selectValue}
          isValidNewOption={this.isValidNewOption}
          newOptionCreator={this.newOptionCreator}
          onNewOptionClick={this.onNewOptionClick}
          promptTextCreator={this.promptTextCreator}
          creatable
          isLoading={this.state.selectIsLoading}
        />
        {this.renderModal()}
      </div>
    );
  }
}

UrlsSelect.propTypes = propTypes;
UrlsSelect.defaultProps = defaultProps;

const optionsSelector = createSelector(makeSelectUrls(), urls =>
  Object.keys(urls).map(key => {
    const url = urls[key];
    return {
      label: url.url,
      id: url.id,
    };
  }),
);

const valueSelector = createSelector(
  optionsSelector,
  (state, props) => props.value || [],
  (options, value) => value.map(({ id }) => options.find(o => o.id === id)),
);

function mapStateToProps(state, props) {
  return {
    urls: makeSelectUrls()(state),
    options: optionsSelector(state),
    selectValue: valueSelector(state, props),
    activeOrganiserId: makeSelectActiveOrganiserId()(state),
  };
}

function mapDispatchToProps(dispatch) {
  return {
    createUrl: values => dispatch(urlActions.create(values)),
    loadUrls: () => dispatch(urlActions.load()),
    updateUrl: (id, value) => dispatch(urlActions.update(id, value)),
    deleteUrl: id => dispatch(urlActions.delete(id)),
  };
}

export default connect(mapStateToProps, mapDispatchToProps)(UrlsSelect);
