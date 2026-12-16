/**
 *
 * CreateProfileWizard
 *
 */

import React from 'react';
import PropTypes from 'prop-types';
import { connect } from 'react-redux';
import { destroy } from 'redux-form';
import { createStructuredSelector } from 'reselect';
import _ from 'lodash';

import { apiErrors } from 'core/runtime-errors';
import { organiserActions } from 'services/api/actions';
import { routerActions } from 'core/router';
import { actions as modalActions } from 'containers/ModalProvider';
import {
  makeSelectIsAuthenticated,
  makeSelectUserOrganisersCount,
} from 'services/api/selectors';
import { detectLang } from 'services/yandex';
import Wizard, { WizardSteps, WizardStep, withWizard } from 'components/Wizard';
import ProfileCreatedModal from './ProfileCreatedModal';
import {
  NewProfileForm,
  SignUpForm,
  ConfirmEmailForm,
  PasswordForm,
  SelectExistingProfileForm,
} from './forms';
import { Header, CreateProfileDescription, WrongAfficheId } from './components';
import './styles.scss';
import { formView } from './messages';

const propTypes = {
  createOrganiser: PropTypes.func.isRequired,
  destroyForm: PropTypes.func.isRequired,
  push: PropTypes.func.isRequired,
  showModal: PropTypes.func.isRequired,

  onClose: PropTypes.func,
  isAuthenticated: PropTypes.bool,
  organisersCount: PropTypes.number,
  afficheId: PropTypes.number,
};

const defaultProps = {
  onClose: null,
  isAuthenticated: false,
  organisersCount: null,
  afficheId: null,
};

const FormsTopBlock = withWizard(({ wizard }) => {
  const step = _.get(wizard, 'step.name');
  const lastStep = _.get(_.last(wizard.steps), 'name');

  return (
    <div>
      <Header />
      {step !== lastStep && <CreateProfileDescription />}
    </div>
  );
});

class CreateProfileWizard extends React.PureComponent {
  constructor(props) {
    super(props);

    this.afficheId = props.afficheId;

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
    this.props.destroyForm('createProfileWizard');
  }

  onWizardInit = ({ wizard }) => {
    this.wizard = wizard;
  };

  handleNewProfileComplete = res => {
    if (!this.mounted) return false;

    const status = _.get(res, 'payload.status', null);
    if (status === 422) {
      this.afficheId = null;
      this.wizard.jumpToStep('wrongAfficheId');
    } else if (this.props.isAuthenticated) {
      _.delay(() => {
        this.props.showModal({ component: ProfileCreatedModal });
      }, 1000);
      const id =
        _.get(res, 'rawResponse.id') || _.get(res, 'payload.rawResponse.id');
      this.props.push(`/my-calendar/${id}`);
      this.props.onClose();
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

        const titleParam = { title: { [lang]: newOrganiserTitle } };
        const finalParams = this.afficheId
          ? { ...titleParam, affiches: [this.afficheId] }
          : titleParam;
        return createOrganiser(finalParams);
      });
    }

    this.newOrganiserTitle = newOrganiserTitle;
    this.wizard.jumpToStep('signup');
  };

  handleSignUpComplete = res => {
    if (_.has(res, 'payload.token')) {
      this.handleNewProfileSubmit({
        newOrganiserTitle: this.newOrganiserTitle,
      }).then(res => this.handleNewProfileComplete(res));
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
    return this.handleNewProfileSubmit({ newOrganiserTitle }).then(resp =>
      this.handleNewProfileComplete(resp),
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

  render() {
    const { onClose } = this.props;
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
                <SelectExistingProfileForm linkTo="profile" onClose={onClose} />

                <NewProfileForm
                  onComplete={this.handleNewProfileComplete}
                  onSubmit={this.handleNewProfileSubmit}
                  buttonIntlMessage={formView.createNewAccount}
                  captionIntlMessage={
                    formView.orCreateNewAccountWithDiffSetOfEvents
                  }
                />
              </div>
            </WizardStep>

            <WizardStep name="wrongAfficheId">
              <WrongAfficheId
                onButtonClick={() => {
                  this.wizard.jumpToStep(initialStep);
                }}
              />
            </WizardStep>
          </WizardSteps>
        </div>
      </Wizard>
    );
  }
}

CreateProfileWizard.propTypes = propTypes;
CreateProfileWizard.defaultProps = defaultProps;

const mapStateToProps = createStructuredSelector({
  isAuthenticated: makeSelectIsAuthenticated(),
  organisersCount: makeSelectUserOrganisersCount(),
});

const mapDispatchToProps = {
  createOrganiser: organiserActions.create,
  destroyForm: destroy,
  push: routerActions.push,
  showModal: modalActions.showModal,
};

export default connect(mapStateToProps, mapDispatchToProps)(
  CreateProfileWizard,
);
