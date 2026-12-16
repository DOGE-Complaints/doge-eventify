/**
 * ChangeCapacityModal
 */

import PropTypes from 'prop-types';
import React from 'react';
import { connect } from 'react-redux';
import { compose } from 'recompose';
import { FormattedMessage } from 'react-intl';
import { reduxForm, Field, getFormValues } from 'redux-form';
import { createSelector, createStructuredSelector } from 'reselect';
import _ from 'lodash';

import Form from 'components/Form';
import renderInputText from 'components/InputText/render';
import { words, actionsMessages } from 'commonMessages';
import ModalDialog from 'components/ModalDialog';
import * as validator from 'utils/validator';

import messages from '../messages';
import './styles.scss';

const propTypes = {
  hideModal: PropTypes.func.isRequired,
  onSave: PropTypes.func.isRequired,
};

class ChangeCapacityModal extends React.PureComponent {
  handleSave = () => {
    const { onSave, hideModal, capacity, dirty, invalid } = this.props;

    if (dirty && !invalid) {
      onSave(capacity);
      hideModal();
    }
  };

  render() {
    const { hideModal, style } = this.props;

    return (
      <ModalDialog
        style={style}
        styleName="dialog"
        hideModal={hideModal}
        size="small"
        titleIntl={actionsMessages.changeCapacity}
        withButtons
        onSave={this.handleSave}
      >
        <Form>
          <span styleName="desc">
            <FormattedMessage {...messages.changeCapacityModalDesc} />
          </span>

          <div styleName="capacity">
            <Field
              name="capacity"
              component={renderInputText}
              styleName="capacity__input"
            />

            <span styleName="capacity__label">
              <FormattedMessage {...words.persons} />
            </span>
          </div>
        </Form>
      </ModalDialog>
    );
  }
}

ChangeCapacityModal.propTypes = propTypes;

const reduxFormEnhancer = reduxForm({
  form: 'changeCapacityModal',
  validate: ({ capacity }) => ({
    capacity: validator.positiveInteger(capacity),
  }),
});

const selectCapacityFromForm = createSelector(
  getFormValues('changeCapacityModal'),
  formValues => _.get(formValues, 'capacity'),
);

const mapStateToProps = createStructuredSelector({
  capacity: selectCapacityFromForm,
});

export default compose(connect(mapStateToProps), reduxFormEnhancer)(
  ChangeCapacityModal,
);
