/**
 * NotFoundPage
 */

import React from 'react';

import './styles.scss';

const onClickHome = e => {
  e.preventDefault();

  if (window !== 'undefined' && window.location.href) {
    window.location.href = 'https://evt.life';
  }
};

const linkStyle = {
  position: 'absolute',
  top: '80%',
  left: '50%',
  transform: 'translate(-50%, -50%)',
  color: '#169688',
  fontSize: '22px',
  lineHeight: 2,
  zIndex: 1000,
};

function NotFound() {
  return (
    <div styleName="container">
      <div styleName="svg-container">
        <svg
          version="1.1"
          xmlns="http://www.w3.org/2000/svg"
          styleName="svg"
          viewBox="0 0 600 100"
        >
          <defs>
            <filter id="notFoundTextFilter">
              <feFlood floodColor="white" result="white" />
              <feFlood floodColor="rgb(255, 87, 34)" result="flood1" />
              <feFlood floodColor="rgb(22, 150, 136)" result="flood2" />
              <feOffset in="SourceGraphic" dx="3" dy="0" result="off1a" />
              <feOffset in="SourceGraphic" dx="2" dy="0" result="off1b" />
              <feOffset in="SourceGraphic" dx="-3" dy="0" result="off2a" />
              <feOffset in="SourceGraphic" dx="-2" dy="0" result="off2b" />
              <feComposite
                in="flood1"
                in2="off1a"
                operator="in"
                result="comp1"
              />
              <feComposite
                in="flood2"
                in2="off2a"
                operator="in"
                result="comp2"
              />

              <feMerge x="0" width="100%" result="merge1">
                <feMergeNode in="white" />
                <feMergeNode in="comp1" />
                <feMergeNode in="off1b" />

                <animate
                  attributeName="y"
                  id="y"
                  dur="6s"
                  values="104px; 104px; 30px; 105px; 30px; 2px; 2px; 50px; 40px; 105px; 105px; 20px; 6ßpx; 40px; 104px; 40px; 70px; 10px; 30px; 104px; 102px"
                  keyTimes="0; 0.362; 0.368; 0.421; 0.440; 0.477; 0.518; 0.564; 0.593; 0.613; 0.644; 0.693; 0.721; 0.736; 0.772; 0.818; 0.844; 0.894; 0.925; 0.939; 1"
                  repeatCount="indefinite"
                />

                <animate
                  attributeName="height"
                  id="h"
                  dur="6s"
                  values="10px; 0px; 10px; 30px; 50px; 0px; 10px; 0px; 0px; 0px; 10px; 50px; 40px; 0px; 0px; 0px; 40px; 30px; 10px; 0px; 50px"
                  keyTimes="0; 0.362; 0.368; 0.421; 0.440; 0.477; 0.518; 0.564; 0.593; 0.613; 0.644; 0.693; 0.721; 0.736; 0.772; 0.818; 0.844; 0.894; 0.925; 0.939; 1"
                  repeatCount="indefinite"
                />
              </feMerge>

              <feMerge
                x="0"
                width="100%"
                y="60px"
                height="65px"
                result="merge2"
              >
                <feMergeNode in="white" />
                <feMergeNode in="comp2" />
                <feMergeNode in="off2b" />

                <animate
                  attributeName="y"
                  id="y"
                  dur="3s"
                  values="103px; 104px; 69px; 53px; 42px; 104px; 78px; 89px; 96px; 100px; 67px; 50px; 96px; 66px; 88px; 42px; 13px; 100px; 100px; 104px;"
                  keyTimes="0; 0.055; 0.100; 0.125; 0.159; 0.182; 0.202; 0.236; 0.268; 0.326; 0.357; 0.400; 0.408; 0.461; 0.493; 0.513; 0.548; 0.577; 0.613; 1"
                  repeatCount="indefinite"
                />

                <animate
                  attributeName="height"
                  id="h"
                  dur="3s"
                  values="0px; 0px; 0px; 16px; 16px; 12px; 12px; 0px; 0px; 5px; 10px; 22px; 33px; 11px; 0px; 0px; 10px"
                  keyTimes="0; 0.055; 0.100; 0.125; 0.159; 0.182; 0.202; 0.236; 0.268; 0.326; 0.357; 0.400; 0.408; 0.461; 0.493; 0.513;  1"
                  repeatCount="indefinite"
                />
              </feMerge>

              <feMerge>
                <feMergeNode in="SourceGraphic" />

                <feMergeNode in="merge1" />
                <feMergeNode in="merge2" />
              </feMerge>
            </filter>
          </defs>

          <text
            x="50%"
            y="50%"
            textAnchor="middle"
            filter="url(#notFoundTextFilter)"
          >
            404 :(
          </text>
        </svg>
      </div>
      <a
        href="https://evt.life"
        title="Evt.life"
        style={linkStyle}
        onClick={onClickHome}
      >
        Evt.life
      </a>
    </div>
  );
}

export default NotFound;
