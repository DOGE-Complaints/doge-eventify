import React from 'react';
import PropTypes from 'prop-types';
import styled from 'styled-components';

import SyntheticProgress from './syntheticProgress';

const propTypes = {
  className: PropTypes.string,
  percent: PropTypes.oneOfType([PropTypes.number, PropTypes.string]),
  strokeColor: PropTypes.string,
  strokeLinecap: PropTypes.oneOf(['butt', 'round', 'square']),
  strokeWidth: PropTypes.oneOfType([PropTypes.number, PropTypes.string]),
  style: PropTypes.object,
  trailColor: PropTypes.string,
  trailWidth: PropTypes.oneOfType([PropTypes.number, PropTypes.string]),
  trickle: PropTypes.bool,
  start: PropTypes.bool,
  startOnMount: PropTypes.bool,
  speed: PropTypes.number,
};

const defaultProps = {
  className: '',
  percent: 0,
  strokeColor: '#169688',
  strokeLinecap: 'round',
  strokeWidth: 1,
  style: {},
  trailColor: 'rgba(0, 0, 0, 0.08)',
  trailWidth: 1,
  trickle: true,
  start: false,
  startOnMount: true,
  speed: 250,
};

const Container = styled.svg`
  display: block;
  opacity: ${props => (props.visible ? '1' : '0')};
  transform: ${props =>
    props.visible ? 'scale3d(1, 1, 1)' : 'scale3d(1, 0, 1)'};
  transform-origin: 0 50%;
  transition: 0.3s opacity ease, 0.3s transform ease;
  height: 2px;
  width: 100%;
`;

class Progressbar extends React.Component {
  static getDerivedStateFromProps(props, state) {
    if (props.percent !== state.percent && !props.trickle) {
      return { percent: props.percent };
    }

    return null;
  }

  constructor(props) {
    super(props);

    this.progress = new SyntheticProgress({
      trickle: props.trickle,
      speed: props.speed,
      trickleSpeed: props.speed,
    });

    this.state = {
      percent: props.percent,
    };
  }

  componentDidMount() {
    if (this.props.startOnMount || this.props.start) {
      this.progress.onChange(({ percent }) => {
        this.setState({
          percent: this.props.start ? percent : 100,
        });
      });

      this.progress.start();
    }
  }

  componentDidUpdate() {
    if (!this.path) {
      return;
    }

    const { start } = this.props;
    const progressStarted = this.progress.isStarted;
    if (start && !progressStarted) {
      this.progress.start();
    } else if (!start && progressStarted) {
      this.progress.done(true);
    }

    const pathStyle = this.path.style;
    pathStyle.transitionDuration = '.3s, .3s, .3s, .06s';

    const now = Date.now();
    if (this.prevTimeStamp && now - this.prevTimeStamp < 100) {
      pathStyle.transitionDuration = '0s, 0s';
    }
    this.prevTimeStamp = Date.now();
  }

  render() {
    const {
      className,
      strokeColor,
      strokeLinecap,
      strokeWidth,
      style,
      trailColor,
      trailWidth,
      start,
    } = this.props;
    const { percent } = this.state;

    const pathStyle = {
      strokeDasharray: '100px, 100px',
      strokeDashoffset: `${100 - percent}px`,
      transition: 'stroke-dashoffset 0.3s ease 0s, stroke 0.3s linear',
    };

    const center = strokeWidth / 2;
    const right = 100 - strokeWidth / 2;
    const pathString = `M ${strokeLinecap === 'round' ? center : 0},${center}
           L ${strokeLinecap === 'round' ? right : 100},${center}`;
    const viewBoxString = `0 0 100 ${strokeWidth}`;

    return (
      <Container
        className={className}
        viewBox={viewBoxString}
        preserveAspectRatio="none"
        style={style}
        visible={start && percent >= 0 && percent < 100}
      >
        <path
          d={pathString}
          strokeLinecap={strokeLinecap}
          stroke={trailColor}
          strokeWidth={trailWidth || strokeWidth}
          fillOpacity="0"
        />
        <path
          d={pathString}
          strokeLinecap={strokeLinecap}
          stroke={strokeColor}
          strokeWidth={strokeWidth}
          fillOpacity="0"
          ref={path => {
            this.path = path;
          }}
          style={pathStyle}
        />
      </Container>
    );
  }
}

Progressbar.propTypes = propTypes;
Progressbar.defaultProps = defaultProps;

export default Progressbar;
