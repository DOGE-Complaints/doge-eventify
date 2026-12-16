import React from 'react';
import PropTypes from 'prop-types';

import Translate from 'containers/Translate';
import './styles.scss';

function Title({ title }) {
  return (
    <span styleName="title">
      <Translate value={title} />
    </span>
  );
}

Title.propTypes = {
  title: PropTypes.object.isRequired,
};

export default Title;
