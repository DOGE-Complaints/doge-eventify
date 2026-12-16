import PropTypes from 'prop-types';
import React from 'react';
import { FormattedMessage } from 'react-intl';

import TagsSelect from 'containers/TagsSelect';
import { actionsMessages } from 'commonMessages';

const renderTagsSelect = props => {
  const { input, meta, ...restProps } = props;
  const value = input.value;
  const selectProps = {
    ...restProps,
    onChange: input.onChange,
    name: input.name,
    value,
    invalid: meta.touched && meta.invalid,
  };

  return <TagsSelect {...selectProps} />;
};

const promptTextCreator = label => (
  <FormattedMessage {...actionsMessages.createTag} values={{ label }} />
);

renderTagsSelect.propTypes = {
  input: PropTypes.object.isRequired,
  meta: PropTypes.object.isRequired,
  promptTextCreator: PropTypes.func,
};

renderTagsSelect.defaultProps = {
  promptTextCreator,
};

export default renderTagsSelect;
