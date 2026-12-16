/**
 * FormView
 */

import PropTypes from 'prop-types';
import React from 'react';
import { compose, withProps } from 'recompose';
import { reduxForm, Field } from 'redux-form';
import { FormattedMessage, FormattedHTMLMessage } from 'react-intl';
import { connect } from 'react-redux';
import { createSelector } from 'reselect';
import _ from 'lodash';

import { addNotification } from 'core/notifications';
import { actions } from 'containers/ModalProvider';
import Form from 'components/Form';
import FormControl from 'components/FormControl';
import renderInputText from 'components/InputText/render';
import Button from 'components/Button';
import { notificationTitles, actionsMessages } from 'commonMessages';
import * as validator from 'utils/validator';
import { emailSubscribePetersburg } from 'services/api/actions';
import { makeSelectUser } from 'services/api/selectors';
import featureImgSrc1 from './img/feature-1.svg';
import featureImgSrc2 from './img/feature-2.svg';
import featureImgSrc3 from './img/feature-3.svg';
import messages from './messages';
import './styles.scss';

const propTypes = {
  handleSubmit: PropTypes.func.isRequired,
  onCancelClick: PropTypes.func.isRequired,

  submitting: PropTypes.bool,
};

const defaultProps = {
  submitting: false,
};

const features = [
  {
    name: 'familiar',
    msg: messages.featureOrganisers,
    img: featureImgSrc1,
  },
  {
    name: 'page',
    msg: messages.featureProfilePage,
    img: featureImgSrc2,
  },
  {
    name: 'community',
    msg: messages.featureCommunity,
    img: featureImgSrc3,
  },
];

class FormView extends React.PureComponent {
  renderFeatures() {
    return (
      <div styleName="features">
        {features.map(({ name, msg, img = '' }) => (
          <div key={name} styleName="features__item">
            <div
              style={{ backgroundImage: `url(${img})` }}
              styleName="features__item__img"
            />

            <div styleName="features__item__title">
              <FormattedHTMLMessage {...msg} />
            </div>
          </div>
        ))}
      </div>
    );
  }

  render() {
    const { handleSubmit, submitting, onCancelClick } = this.props;
    return (
      <div styleName="container">
        <div>
          <div styleName="features-caption">
            <FormattedMessage {...messages.caption} />
          </div>
          {this.renderFeatures()}
          <p>
            <FormattedMessage {...messages.paragraphFirst} />
          </p>
          <p>
            <FormattedMessage {...messages.paragraphSecond} />
          </p>
        </div>

        <Form styleName="form" onSubmit={handleSubmit}>
          <FormControl>
            <Field
              id="emailInput"
              name="email"
              placeholder="Ваш e-mail"
              component={renderInputText}
              required
            />
          </FormControl>

          <div styleName="form__buttons">
            <Button
              styleName="button"
              type="success"
              onClick={handleSubmit}
              disabled={submitting}
            >
              Получить уведомление
            </Button>

            <Button
              styleName="cancel-button"
              type="default"
              onClick={onCancelClick}
            >
              Закрыть
            </Button>
          </div>
        </Form>
      </div>
    );
  }
}

FormView.propTypes = propTypes;
FormView.defaultProps = defaultProps;

const reduxFormEnhancer = reduxForm({
  form: 'petersburg',
  validate: values => ({
    email: validator.email(values.email),
  }),
});

const userEmailSelector = createSelector(makeSelectUser(), user =>
  _.get(user, 'email'),
);

function mapStateToProps(state) {
  return {
    initialValues: {
      email: userEmailSelector(state),
    },
  };
}

function mapDispatchToProps(dispatch, ownProps) {
  return {
    onSubmit: data =>
      dispatch(emailSubscribePetersburg(data)).then(resp => {
        if (resp.error) {
          return Promise.reject(resp.payload);
        }
        return resp;
      }),
    onSubmitSuccess: (r, d, form) => {
      form.reset();
      _.delay(() => {
        dispatch(
          addNotification({
            title: <FormattedMessage {...notificationTitles.thanks} />,
            status: 'success',
            dismissible: true,
            dismissAfter: 6000,
          }),
        );
      }, 500);
      dispatch(actions.hideAllModals());
      if (ownProps.onSubmitSuccess) ownProps.onSubmitSuccess();
    },
  };
}

const enhance = compose(
  connect(mapStateToProps, mapDispatchToProps),
  reduxFormEnhancer,
);

export default enhance(FormView);
