/**
 * GoogleMap
 */

import PropTypes from 'prop-types';

import React from 'react';
import _ from 'lodash';

import Icon from 'components/Icon';
import pin from './pin.svg';
import './styles.scss';

class Marker extends React.Component {
  render() {
    const { children, contentTitle, onRequestClose } = this.props;
    return (
      <div styleName="marker-container">
        <div styleName="marker">
          {_.isFunction(onRequestClose) && (
            <button
              type="button"
              styleName="marker__close"
              onClick={onRequestClose}
            >
              <Icon name="cross" fontSize="16px" color="inherit" />
            </button>
          )}

          {children && (
            <div styleName="marker__content">
              {contentTitle && (
                <div styleName="marker__content__title">{contentTitle}</div>
              )}

              {children}
            </div>
          )}

          <img styleName="marker__pin" src={pin} alt="" />
        </div>
      </div>
    );
  }
}

Marker.propTypes = {
  children: PropTypes.node,
  contentTitle: PropTypes.string,
  onRequestClose: PropTypes.func,
};

Marker.defaultProps = {
  children: null,
  contentTitle: null,
  onRequestClose: null,
};

export default Marker;
