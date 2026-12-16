/**
 * FormControl
 */

import PropTypes from 'prop-types';

import React from 'react';
import { FormattedHTMLMessage } from 'react-intl';
import cx from 'classnames';
import _ from 'lodash';

import Label from 'components/Label';

import './styles.scss';

class FormControl extends React.PureComponent {
  getLabel() {
    const {
      label,
      labelTagName,
      labelPosition,
      labelFontWeight,
      labelFor,
      labelIntlMessage,
      renderAfterLabel,
      withStar,
      tooltip,
      labelDoubleOffset,
    } = this.props;

    const labelProps = {
      tagName: labelTagName,
      children: _.isObject(labelIntlMessage) ? (
        <FormattedHTMLMessage {...labelIntlMessage} />
      ) : (
        label
      ),
      position: labelPosition,
      fontWeight: labelFontWeight,
      htmlFor: labelFor,
      withStar,
      tooltip,
      doubleOffset: labelDoubleOffset,
    };
    const labelElement = <Label {...labelProps} />;

    return _.isFunction(renderAfterLabel) ? (
      <div styleName="label-container">
        {labelElement}
        {renderAfterLabel()}
      </div>
    ) : (
      labelElement
    );
  }

  render() {
    const {
      label,
      labelPosition,
      labelIntlMessage,
      controlBadges,
      controlLink,
      inCollapse,
      renderSwitcher,
      doubleOffset,
    } = this.props;

    const showLabel = label || labelIntlMessage;
    const addLabelBefore = showLabel && ['top', 'left'].includes(labelPosition);
    const addLabelAfter =
      showLabel && ['bottom', 'right'].includes(labelPosition);
    const wrapperStyleNames = cx('wrapper', {
      'wrapper--inline-label':
        showLabel && ['left', 'right'].includes(labelPosition),
      'wrapper--in-collapse': inCollapse,
      'wrapper--double-offset': doubleOffset,
    });

    return (
      <div
        styleName={wrapperStyleNames}
        className={this.props.className}
        data-form-control
      >
        {controlLink && <div styleName="link-container">{controlLink()}</div>}
        {renderSwitcher && <div styleName="switcher">{renderSwitcher()}</div>}
        {addLabelBefore && this.getLabel()}
        <div styleName="element">
          {this.props.children}
          {controlBadges && (
            <div styleName="badges-container">{controlBadges()}</div>
          )}
        </div>
        {addLabelAfter && this.getLabel()}
      </div>
    );
  }
}

FormControl.propTypes = {
  children: PropTypes.node.isRequired,
  label: PropTypes.node,
  labelIntlMessage: PropTypes.shape({
    id: PropTypes.string.isRequired,
    defaultMessage: PropTypes.string.isRequired,
    description: PropTypes.oneOfType([PropTypes.string, PropTypes.object]),
  }),
  labelFor: PropTypes.string,
  labelTagName: PropTypes.string,
  labelPosition: PropTypes.oneOf(['top', 'left', 'right', 'bottom']),
  labelFontWeight: PropTypes.oneOf(['normal', 'medium']),
  renderAfterLabel: PropTypes.func,
  className: PropTypes.string,
  controlBadges: PropTypes.func,
  controlLink: PropTypes.func,
  renderSwitcher: PropTypes.func,
  inCollapse: PropTypes.bool,
  withStar: PropTypes.bool,
  doubleOffset: PropTypes.bool,
  labelDoubleOffset: PropTypes.bool,
  tooltip: PropTypes.object,
};

FormControl.defaultProps = {
  label: null,
  labelIntlMessage: null,
  labelFor: null,
  labelTagName: 'label',
  labelPosition: 'top',
  labelFontWeight: 'medium',
  renderAfterLabel: null,
  className: '',
  controlBadges: null,
  controlLink: null,
  renderSwitcher: null,
  inCollapse: false,
  withStar: false,
  doubleOffset: false,
  labelDoubleOffset: false,
  tooltip: null,
};

export default FormControl;
