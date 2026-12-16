import { css } from 'styled-components';
import { generateMedia } from 'styled-media-query';

export const breakpoints = {
  xs: '250px',
  sm: '768px',
  md: '992px',
  lg: '1200px',
};

let media = generateMedia(breakpoints);

const byLabel = Object.keys(breakpoints).reduce((acc, label) => {
  const size = breakpoints[label];

  acc[label] = (...args) => {
    return css`
      @media (min-width: ${size}) {
        ${css(...args)};
      }
    `;
  };

  return acc;
}, {});

media = Object.assign(media, byLabel);

export default media;
