import React from 'react';
import PropTypes from 'prop-types';
import { FormattedMessage, FormattedHTMLMessage } from 'react-intl';
import { Field } from 'redux-form';

import { actionsMessages } from 'commonMessages';
import { messageShape } from 'core/evt-prop-types';
import Form from 'components/Form';
import InputText from 'components/InputText/render';
import Button from 'components/Button';
import { required, minLength } from 'utils/validator';
import { createProfile } from '../messages';
import '../styles.scss';
import formHoc from './formHoc';

const minLen2 = minLength(2);

function NewProfile({
  handleSubmit,
  buttonIntlMessage,
  captionIntlMessage,
  placeholderIntlMessage,
}) {
  return (
    <Form onSubmit={handleSubmit} onKeyPressEnter={handleSubmit}>
      <p>
        <FormattedHTMLMessage {...captionIntlMessage} />
      </p>

      <Field
        name="newOrganiserTitle"
        placeholderIntl={placeholderIntlMessage}
        component={InputText}
        validate={[required, minLen2]}
      />

      <div styleName="form-buttons">
        <div styleName="form-buttons__col">
          <Button type="success" onClick={handleSubmit} wide>
            <FormattedMessage {...buttonIntlMessage} />
          </Button>
        </div>
      </div>
    </Form>
  );
}

NewProfile.propTypes = {
  handleSubmit: PropTypes.func.isRequired,

  buttonIntlMessage: messageShape,
  captionIntlMessage: messageShape,
  placeholderIntlMessage: messageShape,
};

NewProfile.defaultProps = {
  buttonIntlMessage: actionsMessages.continue,
  captionIntlMessage: createProfile.newOrganiserTitleFieldCaption,
  placeholderIntlMessage: createProfile.newOrganiserTitleFieldPlaceholder,
};

export default formHoc(NewProfile);
