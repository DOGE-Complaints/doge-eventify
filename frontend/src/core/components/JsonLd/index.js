import React from 'react';
import PropTypes from 'prop-types';
import stringify from 'json-stable-stringify';

const isValidData = data =>
  data != null && typeof data === 'object' && Array.isArray(data) === false;

function JsonLd({ data }) {
  let finalJson;
  if (isValidData(data)) {
    try {
      finalJson = stringify(data);
    } catch (e) {} // eslint-disable-line no-empty
  }

  if (!finalJson) return null;

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: finalJson }}
    />
  );
}

JsonLd.propTypes = {
  data: PropTypes.object.isRequired,
};

export default JsonLd;
