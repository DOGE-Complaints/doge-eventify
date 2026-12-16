/**
 * Spoiler
 */

import PropTypes from 'prop-types';

import React from 'react';
import cx from 'classnames';

import Collapse from 'components/Collapse';
import './styles.scss';

const propTypes = {
  heading: PropTypes.string.isRequired,
  message: PropTypes.string.isRequired,
  defaultIsOpened: PropTypes.bool,
  children: PropTypes.node,
};
const defaultProps = {
  defaultIsOpened: false,
  children: null,
};

class Spoiler extends React.PureComponent {
  constructor(props) {
    super(props);

    this.state = {
      isOpened: this.props.defaultIsOpened,
    };
  }

  onToggleClick = e => {
    e.preventDefault();

    this.setState({
      isOpened: !this.state.isOpened,
    });
  };

  render() {
    const { heading, message, children } = this.props;

    const togglerStyleName = cx('toggler', {
      'toggler--is-open': this.state.isOpened,
    });

    const spoilerStyleName = cx('spoiler-container', {
      'spoiler-container--is-open': this.state.isOpened,
    });

    return (
      <div>
        <div styleName="toggler-container">
          <div
            styleName={togglerStyleName}
            onClick={this.onToggleClick}
            role="button"
            tabIndex={0}
          >
            {heading}
          </div>
        </div>
        <div styleName={spoilerStyleName}>
          <Collapse isOpened={this.state.isOpened}>
            {message || children}
          </Collapse>
        </div>
      </div>
    );
  }
}

Spoiler.propTypes = propTypes;
Spoiler.defaultProps = defaultProps;

export default Spoiler;
