/* eslint-disable react/no-array-index-key */
import React from 'react';
import _ from 'lodash';

const newline = '\n';

export default function nl2br(text, params) {
  if (typeof text === 'number') {
    return text;
  } else if (typeof text !== 'string') {
    return '';
  }

  const finalParams = Object.assign(
    {},
    { tag: 'span', insertBr: true },
    params,
  );
  const { tag: Component, insertBr } = finalParams;

  const lines = _.filter(
    _.map(text.split(newline), _.trim),
    l => !_.isEmpty(l),
  );
  const linesLastIndex = lines.length - 1;
  return lines.map((line, i) => (
    <Component key={i}>
      {line}
      {insertBr && i < linesLastIndex && <br />}
    </Component>
  ));
}
