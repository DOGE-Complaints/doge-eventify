import PropTypes from 'prop-types';
import React from 'react';
import { injectIntl, intlShape } from 'react-intl';
import { connect } from 'react-redux';
import { change } from 'redux-form';

import { LanguagesSelectField } from 'components/LanguagesSelect';
import Collapse from 'components/Collapse';
import Checkbox from 'components/Checkbox';
import FormControl from 'components/FormControl';
import { changeEventLanguagesSelectVisibility } from '../actions';
import { makeSelectAddEventShowEventLanguagesSelect } from '../selectors';
import messages from '../messages';
import { FORM_NAME } from '../constants';

const spacer = <div style={{ paddingTop: 8 }} />;
function EventLanguages({
  showEventLanguagesSelect,
  onChange,
  intl,
  disabled,
}) {
  return (
    <FormControl
      labelIntlMessage={messages.eventLanguagesLabel}
      withStar={showEventLanguagesSelect}
    >
      <div>
        <Checkbox
          name="hideLanguagesField"
          label={intl.formatMessage(messages.eventLanguagesCheckboxLabel)}
          checked={!showEventLanguagesSelect}
          onChange={onChange}
          disabled={disabled}
        />

        <Collapse
          isOpened={showEventLanguagesSelect}
          forceInitialAnimation
          hasNestedCollapse
        >
          {spacer}
          <LanguagesSelectField name="languages" disabled={disabled} />
        </Collapse>
      </div>
    </FormControl>
  );
}

EventLanguages.propTypes = {
  onChange: PropTypes.func.isRequired,
  showEventLanguagesSelect: PropTypes.bool.isRequired,
  intl: intlShape.isRequired,
};

EventLanguages.defaultProps = {};

export default connect(
  state => ({
    showEventLanguagesSelect: makeSelectAddEventShowEventLanguagesSelect()(
      state,
    ),
  }),
  dispatch => ({
    onChange: e => {
      const newLanguagesValue = e.target.checked ? null : [];
      dispatch(changeEventLanguagesSelectVisibility(!e.target.checked));
      dispatch(change(FORM_NAME, 'languages', newLanguagesValue));
    },
  }),
)(injectIntl(EventLanguages));
