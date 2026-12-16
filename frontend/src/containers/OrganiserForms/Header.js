import React from 'react';
import PropTypes from 'prop-types';
import { FormattedMessage } from 'react-intl';
import styled from 'styled-components';

import Link from 'containers/Link/index';
import Icon from 'components/Icon/index';
import UserEventsOrganiserDropdown from 'components/UserEventsOrganiserDropdown';

import messages from './messages';

const Header = styled.div`
  display: flex;
  flex-flow: row nowrap;
  align-items: center;
  justify-content: space-between;
`;

const AddFormLink = styled(Link)`
  display: inline-flex;
  flex-flow: row nowrap;
  align-items: center;
  color: #169688;
  text-decoration: none;
  transition: 0.3s color ease;

  &:hover {
    color: #bb6adf;
  }

  > span:first-child {
    margin-right: 8px;
  }
`;

function OrganiserFormsHeader({
  organisers,
  activeOrganiserId,
  onChangeOrganiserId,
}) {
  return (
    <Header>
      <UserEventsOrganiserDropdown
        organisers={organisers}
        activeId={activeOrganiserId}
        onChange={onChangeOrganiserId}
      />

      <AddFormLink
        to="form-builder"
        params={{
          organiserId: activeOrganiserId,
          formId: 'new',
        }}
      >
        <Icon name="plus" fontSize="16px" />
        <FormattedMessage {...messages.addNewForm} />
      </AddFormLink>
    </Header>
  );
}

OrganiserFormsHeader.propTypes = {
  onChangeOrganiserId: PropTypes.func.isRequired,
  activeOrganiserId: PropTypes.number.isRequired,

  organisers: PropTypes.arrayOf(PropTypes.object),
};

OrganiserFormsHeader.defaultProps = {
  organisers: [],
};

export default OrganiserFormsHeader;
