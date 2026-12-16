/**
 * AddCityForm
 */

import PropTypes from 'prop-types';

import React from 'react';
import { compose } from 'recompose';
import { reduxForm, Field } from 'redux-form';
import { FormattedMessage, FormattedHTMLMessage } from 'react-intl';
import { geolocated, geoPropTypes } from 'react-geolocated';

import Form from 'components/Form';
import FormControl from 'components/FormControl';
import renderInputText from 'components/InputText/render';
import renderTextarea from 'components/Textarea/render';
import Button from 'components/Button';
import { actionsMessages, words } from 'commonMessages';
import * as validator from 'utils/validator';
import GeolocationHiddenField from 'components/GeolocationHiddenField';
import messages from './messages';
import featureImgSrc1 from './img/feature-1.svg';
import featureImgSrc2 from './img/feature-2.svg';
import featureImgSrc3 from './img/feature-3.svg';
import './styles.scss';

const propTypes = {
  handleSubmit: PropTypes.func.isRequired,
  onCancelClick: PropTypes.func.isRequired,

  submitting: PropTypes.bool,
  ...geoPropTypes,
};

const defaultProps = {
  submitting: false,
};

const features = [
  {
    name: 'map',
    msg: messages.featureCities,
    img: featureImgSrc1,
  },
  {
    name: 'page',
    msg: messages.featureEvents,
    img: featureImgSrc2,
  },
  {
    name: 'community',
    msg: messages.featureCommunity,
    img: featureImgSrc3,
  },
];

class AddCityForm extends React.PureComponent {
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
          <FormattedHTMLMessage {...messages.caption} />
          {this.renderFeatures()}
          <FormattedMessage {...messages.contactUs} />
        </div>

        <Form styleName="form" onSubmit={handleSubmit}>
          <FormControl>
            <Field
              id="cityNameInput"
              name="city"
              placeholderIntl={words.city}
              component={renderInputText}
              required
            />
          </FormControl>

          <FormControl>
            <Field
              id="emailInput"
              name="email"
              placeholderIntl={words.email}
              component={renderInputText}
              required
            />
          </FormControl>

          <FormControl>
            <Field
              id="messageInput"
              name="message"
              placeholder={<FormattedMessage {...words.message} />}
              minRows={3}
              component={renderTextarea}
            />
          </FormControl>

          <div styleName="form__buttons">
            <Button
              styleName="cancel-button"
              type="default"
              onClick={onCancelClick}
            >
              <FormattedMessage {...actionsMessages.cancelText} />
            </Button>

            <Button
              styleName="button"
              type="success"
              onClick={handleSubmit}
              disabled={submitting}
            >
              <FormattedMessage {...actionsMessages.sendRequest} />
            </Button>
          </div>

          <Field name="location" component={GeolocationHiddenField} />
        </Form>
      </div>
    );
  }
}

AddCityForm.propTypes = propTypes;
AddCityForm.defaultProps = defaultProps;

const reduxFormEnhancer = reduxForm({
  form: 'addCity',
  validate: values => ({
    city: validator.required(values.city),
    email: validator.email(values.email),
  }),
});

const enhance = compose(geolocated(), reduxFormEnhancer);

export default enhance(AddCityForm);
