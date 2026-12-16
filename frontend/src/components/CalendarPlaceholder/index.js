import React from 'react';
import PropTypes from 'prop-types';

const weekImg = (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1080 718">
    <g fill="#F5F5F5" fillRule="evenodd">
      <rect width="208" height="48" rx="2" />
      <path d="M4 58h318a4 4 0 0 1 4 4v652a4 4 0 0 1-4 4H4a4 4 0 0 1-4-4V62a4 4 0 0 1 4-4z" />
      <rect width="208" height="48" x="218" rx="2" />
      <rect width="208" height="48" x="436" rx="2" />
      <rect width="208" height="48" x="654" rx="2" />
      <rect width="208" height="48" x="872" rx="2" />
      <path d="M340 58h736a4 4 0 0 1 4 4v652a4 4 0 0 1-4 4H340a4 4 0 0 1-4-4V62a4 4 0 0 1 4-4z" />
    </g>
  </svg>
);

const monthImg = (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1080 718">
    <g fill="#F5F5F5" fillRule="evenodd">
      <rect width="1080" height="68" rx="2" />
      <path d="M758 79h318a4 4 0 0 1 4 4v631a4 4 0 0 1-4 4H758a4 4 0 0 1-4-4V83a4 4 0 0 1 4-4zM4 79h736a4 4 0 0 1 4 4v631a4 4 0 0 1-4 4H4a4 4 0 0 1-4-4V83a4 4 0 0 1 4-4z" />
    </g>
  </svg>
);

const listImg = (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1080 718">
    <g fill="#F5F5F5" fillRule="evenodd">
      <rect width="346" height="68" rx="2" />
      <path d="M4 78h1072a4 4 0 0 1 4 4v144a4 4 0 0 1-4 4H4a4 4 0 0 1-4-4V82a4 4 0 0 1 4-4zm0 163h1072a4 4 0 0 1 4 4v144a4 4 0 0 1-4 4H4a4 4 0 0 1-4-4V245a4 4 0 0 1 4-4zm0 162h1072a4 4 0 0 1 4 4v144a4 4 0 0 1-4 4H4a4 4 0 0 1-4-4V407a4 4 0 0 1 4-4z" />
      <path d="M4 241h1072a4 4 0 0 1 4 4v144a4 4 0 0 1-4 4H4a4 4 0 0 1-4-4V245a4 4 0 0 1 4-4zm0 162h1072a4 4 0 0 1 4 4v144a4 4 0 0 1-4 4H4a4 4 0 0 1-4-4V407a4 4 0 0 1 4-4zm0 163h1072a4 4 0 0 1 4 4v144a4 4 0 0 1-4 4H4a4 4 0 0 1-4-4V570a4 4 0 0 1 4-4z" />
    </g>
  </svg>
);

const mobileImg = (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 343 397">
    <g fill="#F5F5F5" fillRule="evenodd">
      <rect width="343" height="48" rx="4" />
      <rect width="343" height="325" y="72" rx="4" />
    </g>
  </svg>
);

const getImage = type => {
  let image;
  switch (type) {
    case 'week':
      image = weekImg;
      break;
    case 'month':
      image = monthImg;
      break;
    case 'list':
      image = listImg;
      break;
    case 'mobile':
      image = mobileImg;
      break;
    default:
      image = weekImg;
      break;
  }

  return image;
};

function CalendarPlaceholder({ type }) {
  const image = getImage(type);

  return <div>{image}</div>;
}

CalendarPlaceholder.propTypes = {
  type: PropTypes.oneOf(['list', 'month', 'week', 'mobile']),
};
CalendarPlaceholder.defaultProps = {};

export default CalendarPlaceholder;
