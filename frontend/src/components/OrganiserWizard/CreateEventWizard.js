/**
 *
 * CreateEventWizard
 *
 */

import React from 'react';
import PropTypes from 'prop-types';
import { connect } from 'react-redux';
import { destroy } from 'redux-form';
import { FormattedMessage } from 'react-intl';
import { createStructuredSelector } from 'reselect';
import _ from 'lodash';

import { apiErrors } from 'core/runtime-errors';
import { organiserActions } from 'services/api/actions';
import { routerActions } from 'core/router';
import {
  makeSelectIsAuthenticated,
  makeSelectUserOrganisersCount,
} from 'services/api/selectors';
import { detectLang } from 'services/yandex';
import Wizard, { WizardSteps, WizardStep, withWizard } from 'components/Wizard';
import {
  NewProfileForm,
  SignUpForm,
  ConfirmEmailForm,
  PasswordForm,
  SelectExistingProfileForm,
} from './forms';
import { Header, CreateEventDescription } from './components';
import './styles.scss';
import { formView, createEvent } from './messages';

const propTypes = {
  createOrganiser: PropTypes.func.isRequired,
  destroyForm: PropTypes.func.isRequired,
  push: PropTypes.func.isRequired,
  onClose: PropTypes.func.isRequired,

  isAuthenticated: PropTypes.bool,
  organisersCount: PropTypes.number,
};

const defaultProps = {
  isAuthenticated: false,
  organisersCount: null,
};

const FormsTopBlock = withWizard(({ wizard }) => {
  const step = _.get(wizard, 'step.name');
  const lastStep = _.get(_.last(wizard.steps), 'name');

  return step !== lastStep ? (
    <div>
      <Header>
        <FormattedMessage {...createEvent.title} />
      </Header>
      <CreateEventDescription />
    </div>
  ) : (
    <h3 styleName="header">
      <FormattedMessage {...createEvent.pleaseSelectAccount} />
    </h3>
  );
});

class CreateEventWizard extends React.PureComponent {
  constructor(props) {
    super(props);

    this.state = {
      initialStep: null,
      createOrganiserRequestErr: null,
    };
  }

  UNSAFE_componentWillMount() {
    const { isAuthenticated, organisersCount } = this.props;
    const userHaveOrganisers =
      !_.isNull(organisersCount) && organisersCount > 0;
    const initialStep =
      isAuthenticated && userHaveOrganisers
        ? 'createNewOrSelectProfile'
        : 'createNewProfile';

    this.setState({
      initialStep,
    });
  }

  componentDidMount() {
    this.mounted = true;
  }

  UNSAFE_componentWillReceiveProps(nextProps) {
    if (!this.wizard || !_.get(this.wizard, ['step', 'name'])) {
      const { isAuthenticated, organisersCount } = nextProps;
      const userHaveOrganisers =
        !_.isNull(organisersCount) && organisersCount > 0;
      const initialStep =
        isAuthenticated && userHaveOrganisers
          ? 'createNewOrSelectProfile'
          : 'createNewProfile';

      this.setState({
        initialStep,
      });
    }
  }

  componentWillUnmount() {
    this.mounted = false;
    this.props.destroyForm('createEventWizard');
  }

  onWizardInit = ({ wizard }) => {
    this.wizard = wizard;
  };

  handleNewProfileComplete = ({ rawResponse }) => {
    if (!this.mounted) return false;

    if (this.props.isAuthenticated) {
      this.props.push(`/add-event?organiser=${rawResponse.id}`);
    } else {
      this.wizard.jumpToStep('signup');
    }

    this.wizard.stopPending();
  };

  handleNewProfileSubmit = ({ newOrganiserTitle }) => {
    const { isAuthenticated, createOrganiser } = this.props;

    // if user authenticated -> detect lang -> request create profile
    if (isAuthenticated) {
      return detectLang(newOrganiserTitle).then(lang => {
        if (!this.mounted) return false;

        return createOrganiser({ title: { [lang]: newOrganiserTitle } });
      });
    }

    this.newOrganiserTitle = newOrganiserTitle;
    this.wizard.jumpToStep('signup');
  };

  handleSignUpComplete = res => {
    if (_.has(res, 'payload.token')) {
      this.handleNewProfileSubmit({
        newOrganiserTitle: this.newOrganiserTitle,
      }).then(({ payload }) => this.handleNewProfileComplete(payload));
    } else if (_.get(res, 'payload.error')) {
      const { apiError, form } = res;
      let nextStep = null;
      if (
        apiError === apiErrors.ApiUserExistsError ||
        apiError === apiErrors.ApiEmailExistsError
      ) {
        nextStep = 'loginOrSignUpFinish';
      } else {
        nextStep = 'signup';
        form.setSubmitFailed({ email: true });
      }

      this.wizard.jumpToStep(nextStep);
      this.wizard.stopPending();
    } else {
      this.wizard.jumpToStep('emailConfirmation');
      this.wizard.stopPending();
    }
  };

  handleLoginOrSignUpComplete = (res, d, form) => {
    const newOrganiserTitle = _.get(
      form,
      'values.newOrganiserTitle',
      this.newOrganiserTitle,
    );
    return this.handleNewProfileSubmit({ newOrganiserTitle }).then(
      ({ payload }) => this.handleNewProfileComplete(payload),
    );
  };

  handleEmailConfirmComplete = () => {
    this.wizard.jumpToStep('loginOrSignUpFinish');
    this.wizard.stopPending();
  };

  handleChangeEmailClick = e => {
    e.preventDefault();
    this.wizard.jumpToStep('signup');
  };

  handleNewProfileSubmitAndPush = ({ newOrganiserTitle }) => {
    this.handleNewProfileSubmit({ newOrganiserTitle }).then(res => {
      const { payload } = res;
      this.props.onClose();
      this.props.push(`/add-event?organiser=${payload.result}`);
    });
  };

  render() {
    const { initialStep } = this.state;

    return (
      <Wizard styleName="container" onInit={this.onWizardInit}>
        <div styleName="container__inner">
          <FormsTopBlock />

          <WizardSteps initialStep={initialStep}>
            <WizardStep name="createNewProfile">
              <NewProfileForm
                onComplete={this.handleNewProfileComplete}
                onSubmit={this.handleNewProfileSubmit}
                captionIntlMessage={createEvent.newOrganiserTitleFieldCaption}
                placeholderIntlMessage={
                  createEvent.orCreateNewAccountWithDiffSetOfEvents
                }
              />
            </WizardStep>

            <WizardStep name="signup">
              <SignUpForm onComplete={this.handleSignUpComplete} />
            </WizardStep>

            <WizardStep name="emailConfirmation">
              <ConfirmEmailForm
                onComplete={this.handleEmailConfirmComplete}
                onChangeEmailClick={this.handleChangeEmailClick}
              />
            </WizardStep>

            <WizardStep name="loginOrSignUpFinish">
              <PasswordForm onComplete={this.handleLoginOrSignUpComplete} />
            </WizardStep>

            <WizardStep name="createNewOrSelectProfile">
              <div>
                <SelectExistingProfileForm
                  linkTo="event"
                  buttonIntlMessage={createEvent.startDescribingYourEvent}
                  captionIntlMessage={createEvent.organiserSelectboxCaption}
                  placeholderIntlMessage={
                    createEvent.chooseAmongExistingAccounts
                  }
                  onClose={this.props.onClose}
                />

                <NewProfileForm
                  onComplete={this.handleNewProfileComplete}
                  onSubmit={this.handleNewProfileSubmitAndPush}
                  buttonIntlMessage={formView.createNewAccount}
                  captionIntlMessage={
                    formView.orCreateNewAccountWithDiffSetOfEvents
                  }
                  placeholderIntlMessage={
                    createEvent.orCreateNewAccountWithDiffSetOfEvents
                  }
                />
              </div>
            </WizardStep>
          </WizardSteps>
        </div>
      </Wizard>
    );
  }
}

CreateEventWizard.propTypes = propTypes;
CreateEventWizard.defaultProps = defaultProps;

const mapStateToProps = createStructuredSelector({
  isAuthenticated: makeSelectIsAuthenticated(),
  organisersCount: makeSelectUserOrganisersCount(),
});

const mapDispatchToProps = {
  createOrganiser: organiserActions.create,
  destroyForm: destroy,
  push: routerActions.push,
};

export default connect(mapStateToProps, mapDispatchToProps)(CreateEventWizard);
