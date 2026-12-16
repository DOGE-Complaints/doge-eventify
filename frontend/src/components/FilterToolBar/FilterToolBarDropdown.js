import React from 'react';
import PropTypes from 'prop-types';
import { Field } from 'redux-form';
import { findDOMNode } from 'react-dom';
import { FormattedMessage } from 'react-intl';
import cx from 'classnames';
import Measure from 'react-measure';
import { Overlay } from 'react-overlays';

import Icon from 'components/Icon';
import { actionsMessages } from 'commonMessages';
import './dropdown.scss';

function DropdownContainer({ children, style }) {
  const containerStyle = {
    top: style.top,
    left: style.left,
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
};

DropdownContainer.defaultProps = {
  style: null,
};

const propTypes = {
  children: PropTypes.node.isRequired,

  triggerLabel: PropTypes.string,
  triggerLabelIntl: PropTypes.object,
  fillTrigger: PropTypes.bool,
  caption: PropTypes.string,
  header: PropTypes.node,
  withoutCount: PropTypes.bool,
  onUpdate: PropTypes.func,
  fieldName: PropTypes.string,
  emptyValue: PropTypes.oneOfType([
    PropTypes.string,
    PropTypes.number,
    PropTypes.array,
  ]),
};

const defaultProps = {
  triggerLabel: '',
  triggerLabelIntl: null,
  fillTrigger: false,
  caption: null,
  header: null,
  withoutCount: false,
  onUpdate: null,
  fieldName: null,
  emptyValue: [],
};

class FilterToolBarDropdown extends React.PureComponent {
  constructor(props) {
    super(props);

    this.triggerCount = null;

    this.state = {
      show: false,
      dimensions: {
        width: -1,
        height: -1,
      },
    };
  }

  getPopoverTarget = () => findDOMNode(this.container);

  setTriggerCount = count => {
    this.triggerCount = count;
  };

  hideDropdown = () => {
    this.props.onUpdate();
    this.setState({ show: false });
  };

  toggleDropdown = () => {
    if (this.state.show) this.props.onUpdate();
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
      withoutCount,
      fillTrigger,
    } = this.props;
    const triggerCount = this.triggerCount;
    const showCount = Boolean(triggerCount && triggerCount > 0);
    const { show } = this.state;
    const styleName = cx('trigger', {
      'trigger--active': show,
      'trigger--fill': fillTrigger,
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
        <span styleName={arrowStyleName}>
          <Icon name="arrow-down" color="green" fontSize="14px" />
        </span>
      </button>
    );
  }

  renderClearButton = ({ input }) => (
    <button
      type="button"
      styleName="dropdown_footer_link"
      onClick={() => input.onChange(this.props.emptyValue)}
    >
      <FormattedMessage {...actionsMessages.clearText} />
    </button>
  );

  renderOverlay() {
    const { children, caption, header } = this.props;
    const style = { minWidth: this.state.dimensions.width };
    return (
      <div styleName="dropdown" style={style}>
        {header && <div styleName="dropdown_header">{header}</div>}
        <div styleName="dropdown_content">
          {caption && <div styleName="dropdown_content_caption">{caption}</div>}
          {React.cloneElement(children, {
            setTriggerCount: this.setTriggerCount,
          })}
        </div>
        <div styleName="dropdown_footer">
          {this.props.fieldName && (
            <Field
              name={this.props.fieldName}
              component={this.renderClearButton}
            />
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
      <div styleName="column">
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
      </div>
    );
  }
}

FilterToolBarDropdown.propTypes = propTypes;
FilterToolBarDropdown.defaultProps = defaultProps;

export default FilterToolBarDropdown;
