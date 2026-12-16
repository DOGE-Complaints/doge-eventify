/**
 * Spinner
 */

import React from 'react';
import PropTypes from 'prop-types';
import _ from 'lodash';

import './styles.scss';

const spinners = {
  basic: (
    <svg
      width="32px"
      height="32px"
      viewBox="0 0 66 66"
      xmlns="http://www.w3.org/2000/svg"
    >
      <g>
        <animateTransform
          attributeName="transform"
          type="rotate"
          values="0 33 33;270 33 33"
          begin="0s"
          dur="1.4s"
          fill="freeze"
          repeatCount="indefinite"
        />
        <circle
          fill="none"
          strokeWidth="6"
          strokeLinecap="round"
          cx="33"
          cy="33"
          r="30"
          strokeDasharray="187"
          strokeDashoffset="610"
        >
          <animate
            attributeName="stroke"
            values="#169688;#BB6ADF;#F9BC05;#169688"
            begin="0s"
            dur="4.6s"
            fill="freeze"
            repeatCount="indefinite"
          />
          <animateTransform
            attributeName="transform"
            type="rotate"
            values="0 33 33;135 33 33;450 33 33"
            begin="0s"
            dur="1.4s"
            fill="freeze"
            repeatCount="indefinite"
          />
          <animate
            attributeName="stroke-dashoffset"
            values="187;46.75;187"
            begin="0s"
            dur="1.4s"
            fill="freeze"
            repeatCount="indefinite"
          />
        </circle>
      </g>
    </svg>
  ),
  simple: (
    <svg width="40px" height="40px" viewBox="0 0 50 50">
      <path
        fill="#169688"
        d="M43.935,25.145c0-10.318-8.364-18.683-18.683-18.683c-10.318,0-18.683,8.365-18.683,18.683h4.068c0-8.071,6.543-14.615,14.615-14.615c8.072,0,14.615,6.543,14.615,14.615H43.935z"
      >
        <animateTransform
          attributeType="xml"
          attributeName="transform"
          type="rotate"
          from="0 25 25"
          to="360 25 25"
          dur="0.6s"
          repeatCount="indefinite"
        />
      </path>
    </svg>
  ),
  pulse: (
    <div styleName="pulse-spinner">
      <div styleName="pulse-spinner__figure" />
    </div>
  ),
  dots: (
    <div styleName="dots-spinner">
      <div styleName="dots-spinner__dot" />
      <div styleName="dots-spinner__dot" />
      <div styleName="dots-spinner__dot" />
    </div>
  ),
  tail: (
    <div styleName="tail-spinner">
      <div styleName="tail-spinner__inner" />
    </div>
  ),
  puff: (
    <svg
      width="44"
      height="44"
      viewBox="0 0 44 44"
      xmlns="http://www.w3.org/2000/svg"
      stroke="#ff0"
    >
      <g fill="none" fillRule="evenodd" strokeWidth="2">
        <circle cx="22" cy="22" r="1">
          <animate
            attributeName="r"
            begin="0s"
            dur="1.8s"
            values="1; 20"
            calcMode="spline"
            keyTimes="0; 1"
            keySplines="0.165, 0.84, 0.44, 1"
            repeatCount="indefinite"
          />
          <animate
            attributeName="stroke-opacity"
            begin="0s"
            dur="1.8s"
            values="1; 0"
            calcMode="spline"
            keyTimes="0; 1"
            keySplines="0.3, 0.61, 0.355, 1"
            repeatCount="indefinite"
          />
        </circle>
        <circle cx="22" cy="22" r="1">
          <animate
            attributeName="r"
            begin="-0.9s"
            dur="1.8s"
            values="1; 20"
            calcMode="spline"
            keyTimes="0; 1"
            keySplines="0.165, 0.84, 0.44, 1"
            repeatCount="indefinite"
          />
          <animate
            attributeName="stroke-opacity"
            begin="-0.9s"
            dur="1.8s"
            values="1; 0"
            calcMode="spline"
            keyTimes="0; 1"
            keySplines="0.3, 0.61, 0.355, 1"
            repeatCount="indefinite"
          />
        </circle>
      </g>
    </svg>
  ),
};

function Spinner({ offset, theme, className }) {
  const style = {
    padding: offset.map(n => `${n}px`).join(' '),
  };
  return (
    <div styleName="container" className={className} style={style}>
      {_.get(spinners, theme, 'pulse')}
    </div>
  );
}

Spinner.propTypes = {
  offset: PropTypes.arrayOf(PropTypes.number),
  theme: PropTypes.oneOf(['basic', 'pulse', 'dots', 'tail']),
  className: PropTypes.string,
};

Spinner.defaultProps = {
  offset: [],
  theme: 'simple',
  className: null,
};

export default Spinner;
