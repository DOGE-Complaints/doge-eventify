/**
 * How
 */

import PropTypes from 'prop-types';

import React from 'react';
import { injectIntl, intlShape } from 'react-intl';
import { Field } from 'redux-form';
import _ from 'lodash';

import Collapse from 'components/Collapse';
import { ActiveLangSwitch } from 'containers/ContentEditLangs';
import FieldError from 'components/FieldError';
import renderFieldError from 'components/FieldError/render';
import { SwitchField } from 'components/Switch';
import FormControl from 'components/FormControl';
import Spoiler from 'components/Spoiler';
import * as Fields from '../Fields';
import messages from '../messages';

const propTypes = {
  intl: intlShape.isRequired,
};
const defaultProps = {};

class How extends React.PureComponent {
  renderPriceBlock = ({ input }) => {
    const checked = Boolean(input.value);
    const { formatMessage } = this.props.intl;
    const { blocked } = this.props;

    return (
      <div>
        <Collapse isOpened={!checked} hasNestedCollapse>
          <Spoiler
            heading={formatMessage(messages.priceInstructionsHeading)}
            message={formatMessage(messages.priceInstructionsMessage)}
          />

          <Fields.PriceGroups disabled={blocked} />
        </Collapse>
        <FormControl labelIntlMessage={messages.priceRelatedCommentsLabel}>
          <Fields.PricingComment
            placeholder={formatMessage(
              messages.priceRelatedCommentsPlaceholder,
            )}
            disabled={blocked}
            icon={<ActiveLangSwitch />}
          />
        </FormControl>
        <FormControl labelIntlMessage={messages.signupUrlTextareaLabel}>
          <Fields.SignupUrl
            name="signupUrl"
            placeholder={formatMessage(messages.signupUrlPlaceholder)}
            disabled={blocked}
          />
        </FormControl>
        <FormControl labelIntlMessage={messages.paymentOptionsLabel} withStar>
          <Fields.PaymentOptions name="paymentOptions" disabled={blocked} />
          <Field
            name="paymentOptions"
            component={({ meta }) => {
              const { submitFailed, invalid, error } = meta;
              const showError =
                submitFailed &&
                invalid &&
                (_.isString(error) || _.isString(error));
              return showError ? (
                <div style={{ marginTop: -10, paddingBottom: 10 }}>
                  <FieldError>{error}</FieldError>
                </div>
              ) : null;
            }}
          />
        </FormControl>
      </div>
    );
  };

  render() {
    const { formatMessage } = this.props.intl;
    const { blocked } = this.props;
    return (
      <div>
        <FormControl labelIntlMessage={messages.urlsLabel}>
          <Fields.Urls name="urls" disabled={blocked} />
        </FormControl>

        <FormControl labelIntlMessage={messages.contactsLabel} withStar>
          <Fields.Contacts name="contacts" disabled={blocked} />
          <Field name="contacts" component={renderFieldError} />
        </FormControl>

        <FormControl>
          <Field
            label={formatMessage(messages.freeEventCheckbox)}
            name="isFreeEvent"
            type="checkbox"
            component={SwitchField}
            disabled={blocked}
          />
        </FormControl>

        <Field
          name="isFreeEvent"
          component={this.renderPriceBlock}
          disabled={blocked}
        />
      </div>
    );
  }
}

How.propTypes = propTypes;
How.defaultProps = defaultProps;

export default injectIntl(How);
