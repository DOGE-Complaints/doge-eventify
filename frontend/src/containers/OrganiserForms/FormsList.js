import React from 'react';
import PropTypes from 'prop-types';
import { FormattedMessage } from 'react-intl';
import styled from 'styled-components';
import _ from 'lodash';

import FormListItem from './FormListItem';
import messages from './messages';

const EmptyListPlaceholder = () => (
  <FormattedMessage {...messages.emptyFormList} />
);

const List = styled.div`
  margin: 24px 0;
`;

function OrganiserFormsList({ items, onDeleteItem, onCloneItem }) {
  if (_.isEmpty(items)) {
    return <EmptyListPlaceholder />;
  }

  return (
    <List>
      {_.map(items, ({ id, title, fields, organiserId }) => {
        const onDelete = () => onDeleteItem(id);
        const onClone = () => onCloneItem(id);
        return (
          <FormListItem
            key={id}
            id={id}
            title={title}
            fields={fields}
            organiserId={organiserId}
            onDelete={onDelete}
            onClone={onClone}
          />
        );
      })}
    </List>
  );
}

OrganiserFormsList.propTypes = {
  onCloneItem: PropTypes.func.isRequired,
  onDeleteItem: PropTypes.func.isRequired,

  items: PropTypes.arrayOf(PropTypes.object),
};

OrganiserFormsList.defaultProps = {
  items: [],
};

export default OrganiserFormsList;
