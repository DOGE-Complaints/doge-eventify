import React from 'react';
import PropTypes from 'prop-types';
import { FormattedMessage } from 'react-intl';

import { createProfile } from '../messages';
import '../styles.scss';

function CreateOrganiserHeader({ children }) {
  return <h3 styleName="header">{children}</h3>;
}

CreateOrganiserHeader.propTypes = {
  children: PropTypes.node,
};

CreateOrganiserHeader.defaultProps = {
  children: <FormattedMessage {...createProfile.title} />,
};

export default CreateOrganiserHeader;
