import React from 'react';
import PropTypes from 'prop-types';
import { FormattedMessage } from 'react-intl';
import cx from 'classnames';

import { actionsMessages } from 'commonMessages';
import Icon from 'components/Icon';
import Link from 'containers/Link';
import styles from './styles.scss';

function AddEventButton({ organiserId, className }) {
  const linkClassName = cx(styles.link, className);

  return (
    <Link to={`/add-event?organiser=${organiserId}`} className={linkClassName}>
      <Icon
        name="plus"
        color="inherit"
        fontSize="16px"
        containerClassName={styles.icon}
      />
      <FormattedMessage {...actionsMessages.addEvent} />
    </Link>
  );
}

AddEventButton.propTypes = {
  organiserId: PropTypes.number.isRequired,

  className: PropTypes.string,
};

AddEventButton.defaultProps = {
  className: '',
};

export default AddEventButton;
