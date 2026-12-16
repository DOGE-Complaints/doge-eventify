import React from 'react';
import PropTypes from 'prop-types';
import _ from 'lodash';

import Translate from 'containers/Translate';
import withFormats from 'containers/Formats';
import './styles.scss';

function Format({ format, formats }) {
  const formatObj = _.find(formats, ['id', format]);

  return (
    <span styleName="format">
      <Translate value={formatObj.title} />
    </span>
  );
}

Format.propTypes = {
  format: PropTypes.number.isRequired,

  formats: PropTypes.arrayOf(PropTypes.object),
};
Format.defaultProps = {
  formats: [],
};

export default withFormats(Format);
