import React from 'react';
import { FormattedMessage } from 'react-intl';
import PropTypes from 'prop-types';
import { reduxForm, Field, Form } from 'redux-form';
import { connect } from 'react-redux';
import { createStructuredSelector } from 'reselect';
import _ from 'lodash';

import logger from 'core/logger';
import { actionsMessages, words } from 'commonMessages';
import { placeActions } from 'services/api/actions';
import Button from 'components/Button';
import { Row, Col } from 'components/Grid';
import FormControl from 'components/FormControl';
import FieldError from 'components/FieldError/render';
import InputText from 'components/InputText/render';
import Textarea from 'components/Textarea/render';
import { makeSelectLocale } from 'services/intl';
import { detectLang } from 'services/yandex';
import './styles.scss';

const propTypes = {
  handleSubmit: PropTypes.func.isRequired,
  onHide: PropTypes.func.isRequired,

  id: PropTypes.number,
  submitting: PropTypes.bool,
  disabled: PropTypes.bool,
};
const defaultProps = {
  id: null,
  submitting: false,
  disabled: false,
};

class EditPlaceForm extends React.PureComponent {
  render() {
    const { disabled, handleSubmit, submitting, onHide } = this.props;

    return (
      <Form onSubmit={handleSubmit}>
        <FormControl labelIntlMessage={words.name} withStar>
          <Field name="title" disabled={disabled} component={InputText} />

          <Field name="title" component={FieldError} />
        </FormControl>

        <FormControl labelIntlMessage={words.description}>
          <Field
            name="description"
            minRows={2}
            maxRows={4}
            disabled={disabled}
            component={Textarea}
          />
        </FormControl>

        <Row end="xs">
          <Col auto>
            <Button
              type="success"
              onClick={handleSubmit}
              disabled={submitting}
              size="medium"
            >
              <FormattedMessage {...actionsMessages.saveText} />
            </Button>
          </Col>

          <Col auto>
            <Button type="info" onClick={onHide} size="medium">
              <FormattedMessage {...actionsMessages.cancelText} />
            </Button>
          </Col>
        </Row>
      </Form>
    );
  }
}

EditPlaceForm.propTypes = propTypes;
EditPlaceForm.defaultProps = defaultProps;

const WrappedEditPlaceForm = reduxForm({
  form: 'place',
  validate(values) {
    const errors = {};
    const { title } = values;

    if (!title) {
      errors.title = 'Required';
    }

    return errors;
  },
  onSubmit(values, dispatch, props) {
    const { id, locale } = props;
    const title = _.get(values, 'title');
    const description = _.get(values, 'description');

    const dispatchPlaceAction = lang => {
      const translations = _.isNil(description)
        ? {
            title: { [lang]: title },
          }
        : {
            title: { [lang]: title },
            description: { [lang]: description },
          };

      let returnValue;
      if (!id) {
        returnValue = dispatch(
          placeActions.create({
            addressId: props.addressId,
            ...translations,
          }),
        );
      } else {
        returnValue = dispatch(placeActions.update(id, translations));
      }

      return returnValue;
    };

    return detectLang(title)
      .then(dispatchPlaceAction)
      .catch(error => {
        logger.error(error);

        return dispatchPlaceAction(locale);
      });
  },
  onSubmitSuccess(result, dispatch, props) {
    props.onHide();
    props.reset();
    if (props.onSubmitSuccess) props.onSubmitSuccess();
  },
})(EditPlaceForm);

const mapStateToProps = createStructuredSelector({
  locale: makeSelectLocale(),
});

export default connect(mapStateToProps)(WrappedEditPlaceForm);
