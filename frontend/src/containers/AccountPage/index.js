/**
 *
 * AccountPage
 */

import PropTypes from 'prop-types';

import React from 'react';
import { connect } from 'react-redux';
import Helmet from 'react-helmet';
import { intlShape, injectIntl, FormattedMessage } from 'react-intl';
import { createStructuredSelector } from 'reselect';
import _ from 'lodash';
import { addNotification } from 'core/notifications';
import { compose } from 'recompose';

import { Grid } from 'components/Grid';
import Button from 'components/Button';
import Heading from 'components/Heading';
import ModalDialog from 'components/ModalDialog';
import { words, notifications } from 'commonMessages';
import { makeSelectUser } from 'services/api/selectors';
import { changePassword } from 'services/api/actions';
import OrganisersModalForm from 'containers/OrganiserSelect/ModalForm';
import { actions as modalActions } from 'containers/ModalProvider';
import PasswordChangeForm from './PasswordChangeForm';
import messages from './messages';
import './styles.scss';

export class AccountPage extends React.PureComponent {
  render() {
    const {
      user,
      onPasswordChangeSubmit,
      onPasswordChangeSubmitSuccess,
      onPasswordChangeSubmitFail,
      showOrganisersModal,
      intl: { formatMessage },
    } = this.props;
    const email = _.get(user, 'email');
    return (
      <Grid maxWidth={818}>
        <Helmet title={formatMessage(messages.metaTitle)} />

        <Heading level={2}>
          <FormattedMessage {...messages.header} />
        </Heading>

        <div styleName="dialog-wrap">
          <ModalDialog
            titleIntl={messages.mainInformation}
            size="wide"
            inOverlay={false}
            smallPaddigns
          >
            <p>
              <FormattedMessage {...words.email} tagName="b" />
            </p>
            <p>{email}</p>
            <p>
              <FormattedMessage {...messages.infoAboutEmail} />
            </p>

            <Button type="success" onClick={showOrganisersModal}>
              <FormattedMessage {...messages.manageOrganiserButton} />
            </Button>
          </ModalDialog>
        </div>

        <div styleName="form-wrap">
          <PasswordChangeForm
            onSubmit={onPasswordChangeSubmit}
            onSubmitSuccess={onPasswordChangeSubmitSuccess}
            onSubmitFail={onPasswordChangeSubmitFail}
          />
        </div>
      </Grid>
    );
  }
}

AccountPage.propTypes = {
  intl: intlShape.isRequired,
  user: PropTypes.object.isRequired,
  onPasswordChangeSubmit: PropTypes.func.isRequired,
  onPasswordChangeSubmitSuccess: PropTypes.func.isRequired,
  onPasswordChangeSubmitFail: PropTypes.func.isRequired,
  showOrganisersModal: PropTypes.func.isRequired,
};

const mapStateToProps = createStructuredSelector({
  user: makeSelectUser(),
});

function mapDispatchToProps(dispatch) {
  return {
    onPasswordChangeSubmit(values) {
      return dispatch(changePassword(values)).then(resp => {
        if (resp.error) {
          const msg =
            resp.payload.status === 401
              ? 'Wrong old password'
              : resp.payload.response.message;
          return Promise.reject(msg);
        }
        return resp;
      });
    },
    onPasswordChangeSubmitSuccess(action, d, form) {
      form.reset();
      dispatch(
        addNotification({
          message: (
            <FormattedMessage {...notifications.passwordSuccessfullyChange} />
          ),
          status: 'default',
          dismissible: true,
          dismissAfter: 4000,
        }),
      );
    },
    onPasswordChangeSubmitFail(validateErrors, d, err) {
      if (validateErrors) return;
      dispatch(
        addNotification({
          message: `Password change failed - ${err}`,
          status: 'error',
          dismissible: true,
          dismissAfter: 4000,
        }),
      );
    },
    showOrganisersModal() {
      dispatch(
        modalActions.showModal({
          component: OrganisersModalForm,
        }),
      );
    },
  };
}

export default compose(
  connect(mapStateToProps, mapDispatchToProps),
  injectIntl,
)(AccountPage);
