import React from 'react';
import PropTypes from 'prop-types';

import './styles.scss';

function Languages({ languages }) {
  return (
    <div styleName="languages">
      {languages.map(lang => (
        <span key={lang} styleName="languages__item">
          {lang}
        </span>
      ))}
    </div>
  );
}

Languages.propTypes = {
  languages: PropTypes.arrayOf(PropTypes.string).isRequired,
};

export default Languages;
