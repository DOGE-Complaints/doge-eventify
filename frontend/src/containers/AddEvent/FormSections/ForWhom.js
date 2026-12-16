/**
 * For Whom
 */

import React from 'react';
import { injectIntl, intlShape, FormattedMessage } from 'react-intl';
import { Field } from 'redux-form';

import { Row, Col } from 'components/Grid';
import FormControl from 'components/FormControl';
import renderInputText from 'components/InputText/render';
import AgeCategoryOptionsField from 'components/AgeCategoryOptionsField';
import { EventLanguages } from '../components';
import * as Fields from '../Fields';
import messages from '../messages';

const propTypes = {
  intl: intlShape.isRequired,
};
const defaultProps = {};

const ageNormalize = value => value.replace(/[^0-9.,]/g, '');

class ForWhom extends React.PureComponent {
  render() {
    const { formatMessage } = this.props.intl;
    const { blocked } = this.props;
    return (
      <div>
        <EventLanguages disabled={blocked} />

        <FormControl labelIntlMessage={messages.ageCategoriesLabel} withStar>
          <p>
            <FormattedMessage {...messages.ageCategoriesDesc} />
          </p>
          <Field
            name="ageCategories"
            component={AgeCategoryOptionsField}
            disabled={blocked}
          />
        </FormControl>

        <Fields.AdultPresence
          formControlLabelIntlMessage={messages.adultPresenceLabel}
          name="adultPresence"
          disabled={blocked}
        />

        <FormControl labelIntlMessage={messages.ageRestrictionsLabel}>
          <Row>
            <Col xs style={{ maxWidth: 72 }}>
              <Field
                name="ageFrom"
                placeholder={formatMessage(messages.fromText)}
                type="text"
                component={renderInputText}
                normalize={ageNormalize}
                disabled={blocked}
              />
            </Col>
            <Col xs style={{ maxWidth: 72 }}>
              <Field
                name="ageTo"
                placeholder={formatMessage(messages.toText)}
                type="text"
                component={renderInputText}
                normalize={ageNormalize}
                disabled={blocked}
              />
            </Col>
          </Row>
        </FormControl>
      </div>
    );
  }
}

ForWhom.propTypes = propTypes;
ForWhom.defaultProps = defaultProps;

export default injectIntl(ForWhom);
