import React from 'react';

/**
 * Slider
 */

import PropTypes from 'prop-types';

import ReactSlider from 'rc-slider';
import blacklist from 'blacklist';

import Handle from './Handle';
import styles from './styles.scss';

class Slider extends React.Component {
  handle = handleProps => {
    const props = {
      ...handleProps,
      showValue: this.props.showValue,
      formatValue: this.props.formatValue,
    };
    return <Handle {...props} />;
  };

  render() {
    const props = blacklist(this.props, 'showValue', 'formatValue');
    return (
      <ReactSlider {...props} prefixCls={styles.slider} handle={this.handle} />
    );
  }
}

Slider.propTypes = {
  showValue: PropTypes.bool,
  formatValue: PropTypes.func,
};

Slider.defaultProps = {
  showValue: true,
  formatValue: v => v,
};

export default Slider;
