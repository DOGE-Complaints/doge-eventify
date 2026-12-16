import { css, injectGlobal } from 'styled-components';

import sanitize from './sanitize';
import reactVirtualizedCss from './reactVirtualized';
import slickSliderCss from './slickSlider';

const customGlobal = css`
  body {
    min-width: 320px;

    font-size: 14px;
    font-family: 'Open Sans', Helvetica, Arial, sans-serif;
    font-display: swap;
  }

  .wf-opensans-n4-active body {
    font-family: 'Open Sans', sans-serif;
  }

  .eventifyapp-container {
    display: flex;
    flex-direction: column;

    min-height: 100vh;
  }

  .eventifyapp-content {
    position: relative;

    padding: 16px 0;

    flex: 1;
  }

  p {
    margin: 0 0 16px;

    color: #484848;

    font-size: 14px;
    line-height: 1.5;

    b {
      font-weight: 600;
    }
  }

  .blocked {
    position: relative;

    label {
      opacity: 0.5;
    }

    &::before {
      display: block;

      content: ' ';
      position: absolute;
      top: 0;
      right: 0;
      bottom: 0;
      left: 0;
      z-index: 2;

      opacity: 0;
    }
  }

  .c-green {
    color: #169688;
  }

  .c-purple {
    color: #bb6adf;
  }

  .c-orange {
    color: #ff5722;
  }

  .c-red {
    color: #f44336;
  }

  .bouncefix {
    overflow-x: hidden;
    overflow-y: auto;
    -webkit-overflow-scrolling: touch;
  }
`;

export const globalCss = css`
  ${sanitize} ${reactVirtualizedCss} ${slickSliderCss} ${customGlobal};
`;

export default () => injectGlobal`${globalCss}`;
