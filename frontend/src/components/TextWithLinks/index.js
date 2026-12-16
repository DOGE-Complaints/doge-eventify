/**
 *
 * TextWithLinks
 */

import PropTypes from 'prop-types';

import React from 'react';
import _ from 'lodash';

import newLine2br from 'utils/newLine2br';

function TextWithLinks({
  value,
  multiLine,
  truncate,
  truncateLength,
  multiLineParams,
  withoutLinks,
}) {
  const exp = /(https?:\/\/)?([\da-z\.-]+)\.([a-z]{2,6})([\/\w-]*)*\/?/;

  if (!exp.test(value) || withoutLinks) {
    const preparedText = truncate
      ? _.truncate(value, { length: truncateLength })
      : value;
    const string = multiLine
      ? newLine2br(preparedText, multiLineParams)
      : preparedText;

    return <span>{string}</span>;
  }

  const linkMatch = value.match(exp);
  const linkText = linkMatch[0];
  const beginning = value.substring(0, linkMatch.index);
  const ending = value.substring(linkMatch.index + linkText.length);

  const insertBeginningSpace =
    multiLine && beginning.charAt(beginning.length - 1) === ' ';
  const insertEndingSpace = multiLine && ending.charAt(0) === ' ';

  const linkAndEndingAllowedLength =
    truncate && truncateLength - beginning.length;
  const endingAllowedLength =
    truncate && linkAndEndingAllowedLength - linkText.length;

  const beginningPreparedText = truncate
    ? _.truncate(beginning, { length: truncateLength })
    : beginning;
  const beginningString = multiLine
    ? newLine2br(beginningPreparedText, multiLineParams)
    : beginningPreparedText;

  const linkString = truncate
    ? _.truncate(linkText, { length: linkAndEndingAllowedLength })
    : linkText;

  const endingPreparedText = truncate
    ? _.truncate(ending, { length: endingAllowedLength })
    : ending;
  const endingString = multiLine
    ? newLine2br(endingPreparedText, multiLineParams)
    : endingPreparedText;

  const url =
    linkText.search(/^https?/) === -1 ? `http://${linkText}` : linkText;

  return (
    <span>
      {beginningString}
      {insertBeginningSpace && ' '}
      <a href={url} target="_blank" rel="noopener noreferrer">
        {(!truncate || linkAndEndingAllowedLength > 0) && linkString}
      </a>
      {insertEndingSpace && ' '}
      {(!truncate || endingAllowedLength > 0) && endingString}
    </span>
  );
}

TextWithLinks.propTypes = {
  value: PropTypes.string.isRequired,

  truncate: PropTypes.bool,
  truncateLength: PropTypes.number,
  multiLine: PropTypes.bool,
  multiLineParams: PropTypes.shape({
    insertBr: PropTypes.bool,
    tag: PropTypes.string,
  }),
  withoutLinks: PropTypes.bool,
};

TextWithLinks.defaultProps = {
  truncate: false,
  truncateLength: 50,
  multiLine: false,
  multiLineParams: {
    insertBr: true,
    tag: 'span',
  },
  withoutLinks: false,
};

export default TextWithLinks;
