/**
 *
 * PriceCategorySelect
 */

import PropTypes from 'prop-types';

import React from 'react';
import { createSelector } from 'reselect';
import { FormattedMessage, injectIntl, intlShape } from 'react-intl';
import { connect } from 'react-redux';
import blacklist from 'blacklist';
import _ from 'lodash';

import Modal from 'components/Modal';
import Select from 'components/Select';
import { priceCategoryActions } from 'services/api/actions';
import {
  makeSelectPriceCategories,
  makeSelectActiveOrganiserId,
} from 'services/api/selectors';
import { makeSelectActiveLang } from 'containers/ContentEditLangs/selectors';
import ManagePriceCategoriesForm from './Form';
import messages from './messages';

const propTypes = {
  intl: intlShape.isRequired,
  createCategory: PropTypes.func.isRequired,
  loadCategories: PropTypes.func.isRequired,
  updateCategory: PropTypes.func.isRequired,
  deleteCategory: PropTypes.func.isRequired,
  activeOrganiserId: PropTypes.oneOfType([PropTypes.number, PropTypes.string])
    .isRequired,

  priceCategories: PropTypes.object,
  orderedPriceCategoriesArr: PropTypes.arrayOf(PropTypes.object),
  options: PropTypes.array,
  meta: PropTypes.object,
};

const defaultProps = {
  priceCategories: {},
  orderedPriceCategoriesArr: [],
  options: [],
  meta: null,
};

export class PriceCategorySelect extends React.PureComponent {
  constructor(props) {
    super(props);

    this.state = {
      modalOpen: false,
    };
    this.optionButtonProps = {
      onSelect: this.openModal,
      render: () => (
        <span>
          <FormattedMessage {...messages.openFormButton} />
        </span>
      ),
    };
  }

  componentDidMount() {
    if (_.isEmpty(this.props.priceCategories)) {
      this.props.loadCategories();
    }
  }

  UNSAFE_componentWillReceiveProps(nextProps) {
    if (nextProps.activeOrganiserId !== this.props.activeOrganiserId) {
      this.props.loadCategories();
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

  handleSubmit = ({ priceCategories: formValues }) => {
    const {
      priceCategories,
      createCategory,
      updateCategory,
      deleteCategory,
    } = this.props;
    const priceCategoriesArr = _.map(priceCategories);

    const newPriceCategories = _.filter(formValues, o => !o.id);
    const changedPriceCategories = _.differenceWith(
      _.filter(formValues, o => !!o.id),
      priceCategoriesArr,
      _.isEqual,
    );
    const deletedPriceCategories = _.differenceBy(
      _.map(priceCategoriesArr, 'id'),
      _.map(formValues, 'id').filter(_.isEmpty),
    );

    const creatingPromise = _.isEmpty(newPriceCategories)
      ? Promise.resolve()
      : Promise.all(_.map(newPriceCategories, createCategory));

    const deletingPromise = _.isEmpty(deletedPriceCategories)
      ? Promise.resolve()
      : Promise.all(_.map(deletedPriceCategories, deleteCategory));

    const updatingPromise = _.isEmpty(changedPriceCategories)
      ? Promise.resolve()
      : Promise.all(
          _.map(changedPriceCategories, o => updateCategory(o.id, o)),
        );

    return Promise.all([creatingPromise, updatingPromise, deletingPromise]);
  };

  handleSubmitSuccess = () => {
    this.closeModal();
  };

  handleSubmitFail = () => {};

  renderModal() {
    const { orderedPriceCategoriesArr } = this.props;
    const initialValues = {
      priceCategories: orderedPriceCategoriesArr,
      title: {},
      ageCategories: [],
      ageFrom: null,
      ageTo: null,
    };
    return (
      <Modal
        title={this.props.intl.formatMessage(messages.editFormModalTitle)}
        hideModal={this.closeModal}
        show={this.state.modalOpen}
        size="large"
        withoutInnerScrollbar
      >
        <ManagePriceCategoriesForm
          initialValues={initialValues}
          onSubmit={this.handleSubmit}
          onSubmitSuccess={this.handleSubmitSuccess}
          onSubmitFail={this.handleSubmitFail}
          onClose={this.closeModal}
          enableReinitialize
        />
      </Modal>
    );
  }

  render() {
    const { options, meta, ...restProps } = this.props;
    const restSelectProps = blacklist(
      restProps,
      'createCategory',
      'loadCategories',
      'updateCategory',
      'deleteCategory',
    );
    const invalid = _.get(meta, 'touched') && _.get(meta, 'invalid');
    return (
      <div>
        <Select
          {...restSelectProps}
          invalid={invalid}
          error={_.get(meta, 'error')}
          options={options}
          optionButton={this.optionButtonProps}
          valueKey="id"
          searchable
        />
        {this.renderModal()}
      </div>
    );
  }
}

PriceCategorySelect.propTypes = propTypes;
PriceCategorySelect.defaultProps = defaultProps;

const optionsSelector = createSelector(
  makeSelectPriceCategories(),
  makeSelectActiveLang(),
  (priceCategories, activeLang) =>
    Object.keys(priceCategories).map(key => {
      const contact = priceCategories[key];
      const title = contact.title;
      const translateLang = _.has(title, activeLang)
        ? activeLang
        : Object.keys(title)[0];
      return {
        label: contact.title[translateLang],
        id: contact.id,
      };
    }),
);

const orderedPriceCategoriesArrSelector = createSelector(
  makeSelectPriceCategories(),
  priceCategories => _.orderBy(priceCategories, 'id', 'asc'),
);

function mapStateToProps(state) {
  return {
    priceCategories: makeSelectPriceCategories()(state),
    orderedPriceCategoriesArr: orderedPriceCategoriesArrSelector(state),
    options: optionsSelector(state),
    activeOrganiserId: makeSelectActiveOrganiserId()(state),
  };
}

function mapDispatchToProps(dispatch) {
  return {
    createCategory: values => {
      const data = _.pick(values, [
        'title',
        'ageCategories',
        'ageFrom',
        'ageTo',
      ]);
      return dispatch(priceCategoryActions.create(data));
    },
    loadCategories: () => dispatch(priceCategoryActions.load()),
    updateCategory: (id, value) =>
      dispatch(priceCategoryActions.update(id, value)),
    deleteCategory: id => dispatch(priceCategoryActions.delete(id)),
  };
}

export default connect(mapStateToProps, mapDispatchToProps)(
  injectIntl(PriceCategorySelect),
);
