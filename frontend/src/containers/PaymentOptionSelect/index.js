/**
 *
 * PaymentOptionSelect
 */

import PropTypes from 'prop-types';

import React from 'react';
import { createSelector } from 'reselect';
import { injectIntl, intlShape, FormattedMessage } from 'react-intl';
import { connect } from 'react-redux';
import blacklist from 'blacklist';
import _ from 'lodash';

import Modal from 'components/Modal';
import Select from 'components/Select';
import { paymentOptionActions } from 'services/api/actions';
import {
  makeSelectPaymentOptions,
  makeSelectActiveOrganiserId,
} from 'services/api/selectors';
import { PaymentMethodEnum } from 'core/evt-enums';
import AddPaymentOptionForm from './Form';
import messages from './messages';

const propTypes = {
  intl: intlShape.isRequired,
  createPaymentOption: PropTypes.func.isRequired,
  loadPaymentOptions: PropTypes.func.isRequired,
  updatePaymentOption: PropTypes.func.isRequired,
  deletePaymentOption: PropTypes.func.isRequired,
  onChange: PropTypes.func.isRequired,
  value: PropTypes.arrayOf(PropTypes.object),
  paymentOptions: PropTypes.object,
  options: PropTypes.array,
  activeOrganiserId: PropTypes.oneOfType([PropTypes.number, PropTypes.string]),
};

const defaultProps = {
  value: [],
  paymentOptions: {},
  options: [],
};

export class PaymentOptionSelect extends React.PureComponent {
  constructor(props) {
    super(props);

    this.state = {
      modalOpen: false,
    };
    this.optionButtonProps = { onSelect: this.openModal };
  }

  componentDidMount() {
    if (_.size(this.props.paymentOptions) === 0) {
      this.props.loadPaymentOptions();
    }
  }

  UNSAFE_componentWillReceiveProps(nextProps) {
    if (nextProps.activeOrganiserId !== this.props.activeOrganiserId) {
      this.props.loadPaymentOptions();
    }
  }

  onOptionRemove = option => {
    this.props.deletePaymentOption(option.id);
  };

  onOptionEdit = option => {
    const paymentOptionId = option.id;
    this.setState({
      modalOpen: true,
      paymentOptionId,
    });
  };

  resetState = () => {
    this.setState({
      modalOpen: false,
      paymentOptionId: null,
      newPaymentOptionName: null,
    });
  };

  openModal = () => {
    this.setState({
      modalOpen: true,
    });
  };

  closeModal = () => {
    this.setState({
      modalOpen: false,
      paymentOptionId: null,
      newPaymentOptionName: null,
    });
  };

  handleChange = value => {
    this.props.onChange(_.map(value, 'id'));
  };

  renderModal() {
    const { paymentOptionId } = this.state;
    const onSubmit = paymentOptionId
      ? this.props.updatePaymentOption(paymentOptionId)
      : this.props.createPaymentOption;
    const initialValues = paymentOptionId
      ? this.props.paymentOptions[paymentOptionId]
      : null;
    return (
      <Modal
        title={this.props.intl.formatMessage(messages.editFormModalTitle)}
        hideModal={this.closeModal}
        show={this.state.modalOpen}
        size="large"
      >
        <AddPaymentOptionForm
          initialValues={initialValues}
          onRequestCancel={this.closeModal}
          onSubmit={onSubmit}
          onSubmitSuccess={(action, dispatch, form) => {
            const { value, onChange } = this.props;
            const isUpdate = this.state.paymentOptionId;
            form.reset();
            this.resetState();

            if (!isUpdate) {
              this.handleChange([
                ...value,
                _.get(action.payload, 'rawResponse'),
              ]);
            }
          }}
        />
      </Modal>
    );
  }

  render() {
    const { paymentOptions, options, value, ...restProps } = this.props;
    const restSelectProps = blacklist(
      restProps,
      'createPaymentOption',
      'loadPaymentOptions',
      'updatePaymentOption',
      'deletePaymentOption',
    );

    return (
      <div>
        <Select
          {...restSelectProps}
          onChange={this.handleChange}
          value={value}
          options={options}
          isLoading={!paymentOptions}
          optionButton={this.optionButtonProps}
          onOptionRemove={this.onOptionRemove}
          onOptionEdit={this.onOptionEdit}
          valueKey="id"
          optionWithControls
          valueWithControls
          searchable={false}
          highlight={false}
          multi
        />
        {this.renderModal()}
      </div>
    );
  }
}

PaymentOptionSelect.propTypes = propTypes;
PaymentOptionSelect.defaultProps = defaultProps;

const optionsSelector = createSelector(
  makeSelectPaymentOptions(),
  paymentOptions =>
    Object.keys(paymentOptions).map(key => {
      const paymentOption = paymentOptions[key];
      const paymentMethodEnum = PaymentMethodEnum.enumValueOf(
        paymentOption.paymentMethod,
      );
      const methodMsg = <FormattedMessage {...paymentMethodEnum.translate} />;
      return {
        ...paymentOption,
        value: methodMsg,
        label: methodMsg,
      };
    }),
);

const selectValueSelector = createSelector(
  optionsSelector,
  (state, props) => props.value,
  (options, value) => value.map(id => _.find(options, ['id', id])),
);

function mapStateToProps(state, props) {
  return {
    paymentOptions: makeSelectPaymentOptions()(state),
    options: optionsSelector(state),
    value: selectValueSelector(state, props),
    activeOrganiserId: makeSelectActiveOrganiserId()(state),
  };
}

function mapDispatchToProps(dispatch) {
  return {
    createPaymentOption: values =>
      dispatch(paymentOptionActions.create(values)),
    loadPaymentOptions: () => dispatch(paymentOptionActions.load()),
    updatePaymentOption: id => values =>
      dispatch(paymentOptionActions.update(id, values)),
    deletePaymentOption: id => dispatch(paymentOptionActions.delete(id)),
  };
}

export default connect(mapStateToProps, mapDispatchToProps)(
  injectIntl(PaymentOptionSelect),
);
