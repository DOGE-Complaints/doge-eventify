/**
 *
 * ContactsSelect
 */

import PropTypes from 'prop-types';

import React from 'react';
import { createSelector } from 'reselect';
import { injectIntl, intlShape } from 'react-intl';
import { connect } from 'react-redux';
import blacklist from 'blacklist';
import _ from 'lodash';

import Modal from 'components/Modal';
import Select from 'components/Select';
import { contactActions } from 'services/api/actions';
import {
  makeSelectContacts,
  makeSelectActiveOrganiserId,
} from 'services/api/selectors';
import AddContactForm from './Form';
import messages from './messages';

const propTypes = {
  intl: intlShape.isRequired,
  createContact: PropTypes.func.isRequired,
  loadContacts: PropTypes.func.isRequired,
  updateContact: PropTypes.func.isRequired,
  deleteContact: PropTypes.func.isRequired,
  onChange: PropTypes.func.isRequired,
  options: PropTypes.array,
  value: PropTypes.arrayOf(PropTypes.object),
  contacts: PropTypes.object,
  activeOrganiserId: PropTypes.oneOfType([PropTypes.number, PropTypes.string]),
};

const defaultProps = {
  contacts: {},
  options: [],
  value: [],
  activeOrganiserId: null,
};

export class ContactsSelect extends React.PureComponent {
  constructor(props) {
    super(props);

    this.state = {
      modalOpen: false,
    };
    this.optionButtonProps = { onSelect: this.openModal };
  }

  UNSAFE_componentWillMount() {
    this.props.loadContacts();
  }

  UNSAFE_componentWillReceiveProps(nextProps) {
    if (nextProps.activeOrganiserId !== this.props.activeOrganiserId) {
      this.props.loadContacts();
    }
  }

  onOptionRemove = option => {
    this.props.deleteContact(option.id);
  };

  onOptionEdit = option => {
    const contactId = option.id;
    this.setState({
      modalOpen: true,
      contactId,
    });
  };

  resetState = () => {
    this.setState({
      modalOpen: false,
      contactId: null,
      newContactName: null,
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
      contactId: null,
      newContactName: null,
    });
  };

  handleSubmit = values => {
    const { contactId } = this.state;
    const onSubmit = contactId
      ? this.props.updateContact(contactId)
      : this.props.createContact;
    let phones = values.phones;
    let emails = values.emails;
    if (_.isEmpty(phones) && values.new_phones) {
      phones = [values.new_phones];
    }
    if (_.isEmpty(emails) && values.new_emails) {
      emails = [values.new_emails];
    }
    return onSubmit({
      ...values,
      phones,
      emails,
    });
  };

  handleChange = value => {
    this.props.onChange(_.map(value, 'id'));
  };

  renderModal() {
    const { formatMessage } = this.props.intl;
    const { contactId, newContactName } = this.state;
    const initialValues = contactId
      ? this.props.contacts[contactId]
      : { title: newContactName };
    return (
      <Modal
        title={formatMessage(messages.editFormModalTitle)}
        hideModal={this.closeModal}
        show={this.state.modalOpen}
        size="large"
      >
        <AddContactForm
          initialValues={initialValues}
          onRequestCancel={this.closeModal}
          onSubmit={this.handleSubmit}
          onSubmitSuccess={(action, dispatch, form) => {
            const { options, value } = this.props;
            const isUpdate = this.state.contactId;
            form.reset();
            this.resetState();
            const newVal = value.map(val =>
              options.find(option => option.id === val.id),
            );
            if (isUpdate) {
              this.handleChange(newVal);
            } else {
              const newContact = options.find(
                option => option.id === action.payload.result,
              );
              this.handleChange([...newVal, newContact]);
            }
            this.forceUpdate();
          }}
        />
      </Modal>
    );
  }

  render() {
    const { contacts, options, value, ...restProps } = this.props;
    const restSelectProps = blacklist(
      restProps,
      'createContact',
      'loadContacts',
      'updateContact',
      'deleteContact',
    );

    return (
      <div>
        <Select
          {...restSelectProps}
          onChange={this.handleChange}
          value={value}
          options={options}
          isLoading={!contacts}
          optionButton={this.optionButtonProps}
          onOptionRemove={this.onOptionRemove}
          onOptionEdit={this.onOptionEdit}
          valueKey="id"
          optionWithControls
          valueWithControls
          searchable
          multi
        />
        {this.renderModal()}
      </div>
    );
  }
}

ContactsSelect.propTypes = propTypes;
ContactsSelect.defaultProps = defaultProps;

const optionsSelector = createSelector(makeSelectContacts(), contacts =>
  _.map(contacts),
);

const valueSelector = createSelector(
  (state, props) => props.value || [],
  makeSelectContacts(),
  (value, contacts) => value.map(id => _.get(contacts, id)),
);

function mapStateToProps(state, props) {
  return {
    contacts: makeSelectContacts()(state),
    options: optionsSelector(state),
    value: valueSelector(state, props),
    activeOrganiserId: makeSelectActiveOrganiserId()(state),
  };
}

function mapDispatchToProps(dispatch) {
  return {
    createContact: values => dispatch(contactActions.create(values)),
    loadContacts: () => dispatch(contactActions.load()),
    updateContact: id => values => dispatch(contactActions.update(id, values)),
    deleteContact: id => dispatch(contactActions.delete(id)),
  };
}

export default connect(mapStateToProps, mapDispatchToProps)(
  injectIntl(ContactsSelect),
);
