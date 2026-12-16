/**
 * MobileHorizontalList
 */

import React from 'react';
import PropTypes from 'prop-types';
import Scrollbars from 'react-custom-scrollbars';
import _ from 'lodash';

import './styles.scss';

const propTypes = {
  items: PropTypes.array.isRequired,
  renderItem: PropTypes.func.isRequired,

  autoHeightMin: PropTypes.number,
  autoHeightMax: PropTypes.number,
  style: PropTypes.object,
  className: PropTypes.string,
  wrapperClassName: PropTypes.string,
  itemClassName: PropTypes.string,
};

const defaultProps = {
  autoHeightMin: 0,
  autoHeightMax: 200,
  style: null,
  className: null,
  wrapperClassName: null,
  itemClassName: null,
};

const hiddenStyles = {
  // display: 'none !important',
  // visibility: 'hidden',
  // clipPath: 'polygon(0px 0px,0px 0px,0px 0px,0px 0px)',
};

class MobileHorizontalList extends React.PureComponent {
  renderView = props => {
    const { className } = this.props;
    return <div {...props} styleName="list" className={className} />;
  };

  renderScrollbarElement = ({ style, ...props }) => (
    <div {...props} style={{ ...style, ...hiddenStyles }} />
  );

  renderItem = (item, index) => {
    const { renderItem, itemClassName } = this.props;

    return (
      <div key={index} styleName="item" className={itemClassName}>
        {renderItem(item, index)}
      </div>
    );
  };

  render() {
    const {
      items,
      style,
      wrapperClassName,
      autoHeightMin,
      autoHeightMax,
    } = this.props;

    return (
      <div className={wrapperClassName}>
        <Scrollbars
          renderTrackHorizontal={this.renderScrollbarElement}
          renderThumbHorizontal={this.renderScrollbarElement}
          renderTrackVertical={this.renderScrollbarElement}
          renderThumbVertical={this.renderScrollbarElement}
          renderView={this.renderView}
          autoHeightMin={autoHeightMin}
          autoHeightMax={autoHeightMax}
          autoHide={false}
          styleName="container"
          style={style}
          autoHeight
        >
          {_.map(items, this.renderItem)}
        </Scrollbars>
      </div>
    );
  }
}

MobileHorizontalList.propTypes = propTypes;
MobileHorizontalList.defaultProps = defaultProps;

export default MobileHorizontalList;
