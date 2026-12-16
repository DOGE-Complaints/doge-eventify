import PropTypes from 'prop-types';
import React from 'react';
import { FormattedHTMLMessage, FormattedMessage } from 'react-intl';
import { Field } from 'redux-form';

import { TagsCheckboxTreeWithDialog } from 'containers/TagsCheckboxTree';
import FormControl from 'components/FormControl';
import { actionsMessages } from 'commonMessages';
import messages from '../messages';

const renderTagsSelect = props => {
  const { input, ...restProps } = props;
  const checked = input.value || [];
  const onChange = input.onChange;
  return (
    <FormControl>
      <TagsCheckboxTreeWithDialog
        {...restProps}
        checked={checked}
        onChange={onChange}
        maxSelectedTags={5}
        showSelectboxValues
        showUnpublished
        allowCreate
      />
    </FormControl>
  );
};

renderTagsSelect.propTypes = {
  input: PropTypes.object.isRequired,
  meta: PropTypes.object.isRequired,
};

const promptTextCreator = label => (
  <FormattedMessage {...actionsMessages.createTag} values={{ label }} />
);

function Tags({ name, ...restProps }) {
  return (
    <Field
      {...restProps}
      type="select-multiple"
      name={name}
      component={renderTagsSelect}
      promptTextCreator={promptTextCreator}
      tooltip={{
        place: 'right',
        events: 'hover',
        children: <FormattedHTMLMessage {...messages.tagsBalloonContent} />,
      }}
    />
  );
}

Tags.propTypes = {
  name: PropTypes.string,
};

Tags.defaultProps = {
  name: 'tags',
};

export default Tags;
