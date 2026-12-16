import PropTypes from 'prop-types';
import React from 'react';
import { reduxForm, Fields } from 'redux-form';

import Form from 'components/Form';
import { Grid } from 'components/Grid';
import AddEventStickyButtons from 'components/AddEventStickyButtons';
import { ReviewStatusEnum } from 'core/evt-enums';
import { FORM_NAME } from './constants';
import validate from './validation';

class AddEventForm extends React.Component {
  UNSAFE_componentWillReceiveProps(nextProps) {
    if (
      !this.props.anyTouched &&
      nextProps.anyTouched &&
      this.props.onAnyTouched
    ) {
      this.props.onAnyTouched();
    }
  }

  renderButtons = ({ status: statusField, published: publishedField }) => {
    const {
      submitting,
      handleSubmit,
      onPublish,
      onUnpublish,
      onWithdrawFromReview,
      onSendToReview,
      onApprove,
      onDisapprove,
      onPreview,
      onCreateAndPublish,
      showWarningDialog,
      userIsAdmin,
      isNewEvent,
    } = this.props;

    const status = statusField.input.value || ReviewStatusEnum.NULL.name;
    const published = !!publishedField.input.value;
    const statusEnum = ReviewStatusEnum.of(status);
    const isDraft = statusEnum === ReviewStatusEnum.NULL;
    const isApproved = statusEnum === ReviewStatusEnum.APPROVED;
    const isDisapproved = statusEnum === ReviewStatusEnum.DISAPPROVED;
    const isInReview = statusEnum === ReviewStatusEnum.IN_REVIEW;

    const buttonsProps = {
      submitting,
      userIsAdmin,
      status,
      published,
      onSaveDraft: handleSubmit,
      onPreview,
    };

    if (isApproved) {
      buttonsProps.onSaveDraft = () => showWarningDialog();
    }

    // Publish/unpublish buttons
    if (published) {
      buttonsProps.onUnpublish = onUnpublish;
    } else {
      buttonsProps.onPublish = isNewEvent ? onCreateAndPublish : onPublish;
    }

    // Review button
    if (isDraft || isDisapproved) {
      buttonsProps.onSendToReview = onSendToReview;
    } else if (isApproved || isInReview) {
      buttonsProps.onWithdrawFromReview = onWithdrawFromReview;
    }

    // Admin buttons
    if (isInReview && userIsAdmin) {
      buttonsProps.onApprove = onApprove;
      buttonsProps.onDisapprove = () => onDisapprove();
    }

    return <AddEventStickyButtons {...buttonsProps} />;
  };

  render() {
    const { handleSubmit, children, submitting } = this.props;
    return (
      <Form onSubmit={handleSubmit}>
        <Grid>
          {children}

          <Fields
            names={['status', 'published']}
            component={this.renderButtons}
            submitting={submitting}
          />
        </Grid>
      </Form>
    );
  }
}

AddEventForm.propTypes = {
  handleSubmit: PropTypes.func.isRequired,
  children: PropTypes.node.isRequired,
};

export default reduxForm({
  form: FORM_NAME,
  keepDirtyOnReinitialize: false, // fix initialize sessions after create event
  destroyOnUnmount: false, // fix specific dates revalidation
  // enableReinitialize: true, // false for fix specific dates revalidation
  forceUnregisterOnUnmount: false,
  // touchOnChange: true,
  // validate,
})(AddEventForm);
