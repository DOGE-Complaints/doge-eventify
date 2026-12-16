/**
 * EntityList
 */

import PropTypes from 'prop-types';

import React from 'react';
import { FormattedMessage, intlShape, injectIntl } from 'react-intl';
import { connect } from 'react-redux';
import _ from 'lodash';
import cx from 'classnames';

import {
  PaymentOptionForm,
  PriceCategoryForm,
  HolidayBreakForm,
  ContactForm,
} from 'containers/OrganiserEntititesForms';
import PaymentOptionFormMessages from 'containers/PaymentOptionSelect/messages';
import PriceCategoryFormMessages from 'containers/PriceCategorySelect/messages';
import ContactFormMessages from 'containers/ContactsSelect/messages';
import HolidayBreakFormMessages from 'containers/HolidayBreaksContainer/messages';
import Modal from 'components/Modal';
import Icon from 'components/Icon';
import Translate from 'containers/Translate';
import {
  contactActions,
  priceCategoryActions,
  paymentOptionActions,
  holidayBreakActions,
} from 'services/api/actions';
import { actionsMessages } from 'commonMessages';
import { PaymentMethodEnum } from 'core/evt-enums';
import './styles.scss';

const propTypes = {
  intl: intlShape.isRequired,
  dispatch: PropTypes.func.isRequired,
  form: PropTypes.oneOf([
    'priceCategory',
    'paymentOption',
    'holidayBreak',
    'contact',
  ]).isRequired,
  addButtonIntl: PropTypes.object.isRequired,

  items: PropTypes.arrayOf(PropTypes.object),
  onChangeActiveLang: PropTypes.func,
  activeLang: PropTypes.string,
  languages: PropTypes.array,
  disabled: PropTypes.bool,
  withInlineControls: PropTypes.bool,
};

const defaultProps = {
  items: [],
  onChangeActiveLang: _.noop,
  activeLang: '',
  languages: [],
  disabled: false,
  withInlineControls: false,
};

const formsMap = {
  priceCategory: {
    Form: PriceCategoryForm,
    formMessages: PriceCategoryFormMessages,
    size: 'large',
    modalTitleIntl: actionsMessages.managePriceCategory,
    deleteAction: priceCategoryActions.delete,
  },
  paymentOption: {
    Form: PaymentOptionForm,
    formMessages: PaymentOptionFormMessages,
    size: 'large',
    modalTitleIntl: actionsMessages.editPaymentOption,
    deleteAction: paymentOptionActions.delete,
  },
  holidayBreak: {
    Form: HolidayBreakForm,
    formMessages: HolidayBreakFormMessages,
    size: 'medium',
    modalTitleIntl: actionsMessages.editHolidayBreak,
    deleteAction: holidayBreakActions.delete,
  },
  contact: {
    Form: ContactForm,
    formMessages: ContactFormMessages,
    size: 'large',
    modalTitleIntl: actionsMessages.editContact,
    deleteAction: contactActions.delete,
  },
};

class EntityList extends React.PureComponent {
  constructor(props) {
    super(props);

    this.state = {
      modalOpen: false,
      entityId: null,
      showIcons: false,
    };
  }

  resetState = () => {
    this.setState({
      modalOpen: false,
      entityId: null,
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
    });
  };

  handleItemClick = e => {
    const { disabled } = this.props;
    if (disabled) return;

    const entityId = parseInt(e.currentTarget.value, 10);
    this.setState({
      entityId,
      modalOpen: true,
    });
  };

  handleAddBtnClick = () => {
    const { disabled } = this.props;
    if (disabled) return;

    this.setState({
      entityId: null,
      modalOpen: true,
    });
  };

  handleDeleteBtnClick = e => {
    // eslint-disable-line consistent-return
    e.preventDefault();

    const { form, disabled, dispatch } = this.props;
    const id = e.currentTarget.value;

    if (disabled || !id || !_.has(formsMap, [form, 'deleteAction']))
      return false;

    dispatch(formsMap[form].deleteAction(id));
  };

  renderModal() {
    const {
      items,
      form,
      onChangeActiveLang,
      activeLang,
      languages,
      intl: { formatMessage },
    } = this.props;
    const { entityId, modalOpen } = this.state;
    if (!_.has(formsMap, form)) return false;

    const { Form, size, modalTitleIntl } = formsMap[form];

    const initialValues = entityId ? _.find(items, ['id', entityId]) : null;
    return (
      <Modal
        title={formatMessage(modalTitleIntl)}
        hideModal={this.closeModal}
        show={modalOpen}
        size={size}
      >
        <Form
          entityId={entityId}
          initialValues={initialValues}
          onSubmit={this.handleSubmitForm}
          onSubmitSuccess={this.resetState}
          onDeleteSuccess={this.resetState}
          onCancel={this.closeModal}
          languages={languages}
          activeLang={activeLang}
          onChangeActiveLang={onChangeActiveLang}
        />
      </Modal>
    );
  }

  render() {
    const {
      items,
      addButtonIntl,
      form,
      withInlineControls,
      disabled,
    } = this.props;
    const isContactsList = form === 'contact';
    const isPaymentOptionsList = form === 'paymentOption';
    const itemContainerStyleName = cx('item-container', {
      'item-container--disabled': disabled,
    });
    const itemStyleName = cx('item', {
      'item--disabled': disabled,
    });
    const addButtnStyleName = cx('add-button', {
      'add-button--disabled': disabled,
    });

    return (
      <div styleName="container">
        <div styleName="items-list">
          {items.map(({ id, ...rest }) => {
            let title;
            if (isContactsList) {
              title =
                _.get(rest, 'title') ||
                _.first(rest.phones) ||
                _.first(rest.emails);
            } else if (isPaymentOptionsList) {
              const paymentMethodEnum = PaymentMethodEnum.enumValueOf(
                rest.paymentMethod,
              );
              title = <FormattedMessage {...paymentMethodEnum.translate} />;
            } else {
              title = <Translate value={rest.title} />;
            }
            return (
              <div key={id} styleName={itemContainerStyleName}>
                <button
                  type="button"
                  styleName={itemStyleName}
                  onClick={this.handleItemClick}
                  value={id}
                  disabled={disabled}
                >
                  {title}
                </button>

                {withInlineControls && (
                  <div styleName="inline-controls">
                    <Icon
                      name="pen"
                      color="inherit"
                      value={id}
                      fontSize="16px"
                      styleName="inline-controls__btn"
                      onClick={this.handleItemClick}
                      disabled={disabled}
                      button
                    />
                    <Icon
                      name="trash-alt"
                      source="fa"
                      color="inherit"
                      value={id}
                      fontSize="19px"
                      styleName="inline-controls__btn"
                      onClick={this.handleDeleteBtnClick}
                      disabled={disabled}
                      button
                    />
                  </div>
                )}
              </div>
            );
          })}
        </div>

        <button
          type="button"
          styleName={addButtnStyleName}
          onClick={this.handleAddBtnClick}
          disabled={disabled}
        >
          <FormattedMessage {...addButtonIntl} />
        </button>

        {this.renderModal()}
      </div>
    );
  }
}

EntityList.propTypes = propTypes;
EntityList.defaultProps = defaultProps;

export default connect(null, dispatch => ({ dispatch }))(
  injectIntl(EntityList),
);
