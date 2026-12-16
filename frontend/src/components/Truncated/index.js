/**
 *
 * Truncated
 *
 */

import React from 'react';
import PropTypes from 'prop-types';
import { connect } from 'react-redux';
import { FormattedMessage, injectIntl, intlShape } from 'react-intl';
import CopyToClipboard from 'react-copy-to-clipboard';
import _ from 'lodash';
import cx from 'classnames';

import { addNotification } from 'core/notifications';
import SimpleTooltip from 'components/SimpleTooltip';
import messages from './messages';

import './styles.scss';

const propTypes = {
  intl: intlShape.isRequired,
  notify: PropTypes.func.isRequired,

  component: PropTypes.any,
  componentProps: PropTypes.any,
  children: PropTypes.string,
  truncateLength: PropTypes.number,
  show: PropTypes.bool,
};

const defaultProps = {
  component: null,
  componentProps: null,
  children: '',
  truncateLength: 0,
  show: false,
};

class Truncated extends React.PureComponent {
  constructor(props) {
    super(props);

    this.state = {
      truncated: false,
      truncateLength: this.props.truncateLength,
      showCopyToClipboardTooltip: false,
    };
  }

  componentDidMount() {
    this.handleTruncated();
  }

  handleTruncated() {
    if (this.props.children.length > this.state.truncateLength) {
      this.setState({
        truncated: true,
      });
    }
    if (this.props.show) {
      this.showAllText();
    }
  }

  showAllText = () => {
    this.setState({
      truncated: false,
      truncateLength: this.props.children.length,
    });
  };

  handleCopyToClipboard = copiedText => {
    this.props.notify({
      status: 'success',
      message: (
        <FormattedMessage {...messages.valueCopied} values={{ copiedText }} />
      ),
      dismissible: true,
      dismissAfter: 6000,
    });
  };

  renderCopyToClipboard(url) {
    const copyToClipboardTooltip = this.props.intl.formatMessage(
      messages.copyToClipboard,
    );
    if (!this.state.truncated) {
      return (
        <div>
          <CopyToClipboard
            text={url}
            onCopy={() => {
              this.handleCopyToClipboard(url);
            }}
          >
            <button
              type="button"
              styleName="copy-btn"
              data-for="copyToClipboard"
              data-tip={copyToClipboardTooltip}
              onMouseMove={this.showCopyToClipboardTooltip}
              onMouseLeave={this.hideCopyToClipboardTooltip}
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="14"
                height="16"
                viewBox="0 0 14 16"
              >
                <g fill="none" fillRule="evenodd">
                  <rect
                    width="10"
                    height="12"
                    x=".5"
                    y="3.5"
                    stroke="currentColor"
                    rx="2"
                  />
                  <rect
                    width="11"
                    height="1"
                    x="3"
                    fill="currentColor"
                    rx=".5"
                  />
                  <rect
                    width="1"
                    height="12"
                    x="13"
                    fill="currentColor"
                    rx=".5"
                  />
                </g>
              </svg>
            </button>
          </CopyToClipboard>
          <SimpleTooltip id="copyToClipboard" />
        </div>
      );
    }
    return null;
  }

  renderComponent() {
    const { truncated, truncateLength } = this.state;
    const styleName = cx('link', {
      'link--truncated': truncated,
    });
    const { children, ...restProps } = this.props;
    const Component = truncated ? 'span' : this.props.component;
    const truncatedChildren =
      typeof children === 'string'
        ? `${children.slice(0, truncateLength)}...`
        : null;
    const componentProps = truncated
      ? _.pick(restProps.componentProps, ['className', 'style'])
      : restProps.componentProps;

    return (
      <Component {...componentProps} styleName={styleName}>
        {children.length > truncateLength ? truncatedChildren : children}
      </Component>
    );
  }

  render() {
    const { children, componentProps } = this.props;
    const styleName = cx('wrapper', {
      'wrapper--truncated': this.state.truncated,
    });

    return (
      <div styleName={styleName}>
        {this.renderComponent()}
        {!_.isEmpty(componentProps.href) &&
          this.renderCopyToClipboard(children)}
      </div>
    );
  }
}

Truncated.propTypes = propTypes;
Truncated.defaultProps = defaultProps;

function mapDispatchToProps(dispatch) {
  return {
    notify: notification => dispatch(addNotification(notification)),
  };
}

export default connect(null, mapDispatchToProps)(injectIntl(Truncated));
