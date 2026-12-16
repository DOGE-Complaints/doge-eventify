import PropTypes from 'prop-types';
import React from 'react';
import { findDOMNode } from 'react-dom';
import { FormattedMessage } from 'react-intl';
import cx from 'classnames';
import Measure from 'react-measure';
import { Overlay } from 'react-overlays';
import _ from 'lodash';

import Icon from 'components/Icon';
import { actionsMessages } from 'commonMessages';
import './styles.scss';

function DropdownContainer({ children, style, dimensions }) {
  const containerStyle = {
    top: style.top,
    left: dimensions.left,
  };
  return (
    <div styleName="dropdown-container" style={containerStyle}>
      {children}
    </div>
  );
}

DropdownContainer.propTypes = {
  children: PropTypes.node.isRequired,

  style: PropTypes.object,
  dimensions: PropTypes.object,
};

DropdownContainer.defaultProps = {
  style: null,
  dimensions: null,
};

const propTypes = {
  children: PropTypes.node.isRequired,

  triggerLabel: PropTypes.string,
  triggerLabelIntl: PropTypes.object,
  triggerCount: PropTypes.number,
  caption: PropTypes.string,
  header: PropTypes.node,
  onClear: PropTypes.func,
  withoutCount: PropTypes.bool,
  onClose: PropTypes.func,
};

const defaultProps = {
  triggerLabel: '',
  triggerLabelIntl: null,
  triggerCount: null,
  caption: null,
  header: null,
  onClear: null,
  withoutCount: false,
  onClose: _.noop,
};

class Dropdown extends React.PureComponent {
  constructor(props) {
    super(props);

    this.state = {
      show: false,
      dimensions: {
        width: -1,
        height: -1,
      },
    };
  }

  getPopoverTarget = () => findDOMNode(this.container);

  hideDropdown = () => {
    this.props.onClose();
    this.setState({ show: false });
  };

  toggleDropdown = () => {
    if (this.state.show) this.props.onClose();
    this.setState({ show: !this.state.show });
  };

  handleMeasure = dimensions => {
    this.setState({ dimensions });
  };

  refContainer = container => {
    this.container = container;
  };

  renderTrigger() {
    const {
      triggerLabel,
      triggerLabelIntl,
      triggerCount,
      withoutCount,
    } = this.props;
    const showCount = Boolean(triggerCount && triggerCount > 0);
    const { show } = this.state;
    const styleName = cx('trigger', {
      'trigger--active': show,
    });
    const arrowStyleName = cx('trigger_arrow', {
      'trigger_arrow--rotate': show,
    });
    const countStyleName = cx('trigger_count', {
      'trigger_count--hidden': !showCount,
    });

    return (
      <button type="button" styleName={styleName} onClick={this.toggleDropdown}>
        <span styleName="trigger_label">
          {triggerLabelIntl ? (
            <FormattedMessage {...triggerLabelIntl} />
          ) : (
            triggerLabel
          )}
        </span>
        {!withoutCount && (
          <span styleName={countStyleName}>
            <span styleName="trigger_count_value">{triggerCount}</span>
          </span>
        )}
        {!showCount && (
          <span styleName={arrowStyleName}>
            <Icon name="arrow-down" color="green" fontSize="14px" />
          </span>
        )}
      </button>
    );
  }

  renderOverlay() {
    const { children, caption, header, onClear } = this.props;
    const style = { minWidth: this.state.dimensions.width };
    return (
      <div styleName="dropdown" style={style}>
        {header && <div styleName="dropdown_header">{header}</div>}
        <div styleName="dropdown_content">
          {caption && <div styleName="dropdown_content_caption">{caption}</div>}
          {children}
        </div>
        <div styleName="dropdown_footer">
          {onClear && (
            <button
              type="button"
              styleName="dropdown_footer_link"
              onClick={onClear}
            >
              <FormattedMessage {...actionsMessages.clearText} />
            </button>
          )}
          <button
            type="button"
            styleName="dropdown_footer_link"
            onClick={this.hideDropdown}
          >
            <FormattedMessage {...actionsMessages.applyText} />
          </button>
        </div>
      </div>
    );
  }

  render() {
    return (
      <Measure onMeasure={this.handleMeasure}>
        <div styleName="container" ref={this.refContainer}>
          {this.renderTrigger()}
          <Overlay
            placement="bottom"
            show={this.state.show}
            onHide={this.hideDropdown}
            target={this.getPopoverTarget}
            shouldUpdatePosition
            rootClose
          >
            <DropdownContainer dimensions={this.state.dimensions}>
              {this.renderOverlay()}
            </DropdownContainer>
          </Overlay>
        </div>
      </Measure>
    );
  }
}

Dropdown.propTypes = propTypes;
Dropdown.defaultProps = defaultProps;

export default Dropdown;
