import React from 'react';
import PropTypes from 'prop-types';
import { FormattedMessage } from 'react-intl';
import styled from 'styled-components';

import Link from 'containers/Link/index';
import Heading from 'components/Heading/index';
import Icon from 'components/Icon/index';

import { mainMaxWidth } from '../constants';
import messages from '../messages';

const Header = styled.div`
  display: flex;
  flex-flow: row nowrap;
  align-items: center;
  justify-content: space-between;
  max-width: ${mainMaxWidth}px;
`;

const EditTemplatesLink = styled(Link)`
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

function FormBuilderHeader({ isNew, organiserId }) {
  const headerMsg = isNew ? messages.newFormHeader : messages.editFormHeader;

  return (
    <Header>
      <Heading tagName="h1" level={3} weight="regular">
        <FormattedMessage {...headerMsg} />
      </Heading>

      <EditTemplatesLink to="organiser-forms" params={{ organiserId }}>
        <Icon name="pen" fontSize="16px" />
        <FormattedMessage {...messages.editTemplates} />
      </EditTemplatesLink>
    </Header>
  );
}

FormBuilderHeader.propTypes = {
  organiserId: PropTypes.number.isRequired,

  isNew: PropTypes.bool,
};

FormBuilderHeader.defaultProps = {
  isNew: true,
};

export default FormBuilderHeader;
