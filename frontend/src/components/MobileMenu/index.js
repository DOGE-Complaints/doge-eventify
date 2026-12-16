/**
 * MobileMenu
 */

import PropTypes from 'prop-types';

import React from 'react';
import { Modal } from 'react-overlays';
import { isFunction } from 'lodash';
import cx from 'classnames';
import Measure from 'react-measure';

import Bouncefix from 'components/Bouncefix';
import './styles.scss';

const propTypes = {
  children: PropTypes.node.isRequired,
  show: PropTypes.bool,
  modalStyle: PropTypes.object,
  onHide: PropTypes.func,
  renderFooter: PropTypes.func,
  inScreen: PropTypes.bool,
  stickyFooter: PropTypes.bool,
};

const defaultProps = {
  show: false,
  modalStyle: {
    position: 'fixed',
    zIndex: 1040,
    top: 61,
    bottom: 0,
    left: 0,
    right: 0,
  },
  inScreen: false,
  renderFooter: null,
  onHide: () => {},
  stickyFooter: false,
};

class MobileMenu extends React.PureComponent {
  constructor(props) {
    super(props);

    this.state = {
      childrenHeight: null,
      footerHeight: 0,
    };
  }

  handleFooterMeasure = ({ height }) => {
    this.setState({
      footerHeight: height,
    });
  };

  handleChildrenMeasure = ({ height }) => {
    this.setState({
      childrenHeight: height,
    });
  };

  render() {
    const { show, onHide, renderFooter, inScreen, stickyFooter } = this.props;
    const modalStyle = Object.assign(
      {},
      defaultProps.modalStyle,
      this.props.modalStyle,
    );
    const modalStyleName = cx('container', {
      'container--in-screen': inScreen,
    });
    let innerStyle;
    if ((inScreen || stickyFooter) && this.state.footerHeight) {
      innerStyle = {
        paddingBottom: this.state.footerHeight,
      };
    }

    const footerStyleName = cx('footer', {
      'footer--absolute': inScreen && this.state.footerHeight,
      'footer--sticky': stickyFooter && this.state.footerHeight,
    });
    return (
      <Modal
        style={modalStyle}
        show={show}
        backdrop={false}
        onHide={onHide}
        styleName={modalStyleName}
      >
        <Bouncefix className="bouncefix" styleName="wrapper">
          <div styleName="inner" style={innerStyle}>
            <div styleName="children-wrap">{this.props.children}</div>

            {isFunction(renderFooter) && (
              <Measure onMeasure={this.handleFooterMeasure}>
                <div styleName={footerStyleName}>{renderFooter()}</div>
              </Measure>
            )}
          </div>
        </Bouncefix>
      </Modal>
    );
  }
}

MobileMenu.propTypes = propTypes;
MobileMenu.defaultProps = defaultProps;

export default MobileMenu;
