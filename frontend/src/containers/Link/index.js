/**
 *
 * Link
 */

import PropTypes from 'prop-types';

import React from 'react';
import { connect } from 'react-redux';
import cx from 'classnames';
import _ from 'lodash';

import { routerActions } from 'core/router';
import { Link as RouterLink } from 'routes';
import { styles as buttonStyles } from 'components/Button';
import OnClick from './OnClick';

const isModifiedEvent = event =>
  !!(event.metaKey || event.altKey || event.ctrlKey || event.shiftKey);

const propTypes = {
  to: PropTypes.oneOfType([PropTypes.string, PropTypes.object]).isRequired,
  dispatch: PropTypes.func.isRequired,
  children: PropTypes.node.isRequired,

  params: PropTypes.object,
  onClick: PropTypes.func,
  target: PropTypes.string,
  replace: PropTypes.bool,
  prefetch: PropTypes.bool,
  buttonStyle: PropTypes.oneOf([
    'default',
    'primary',
    'success',
    'info',
    'warning',
  ]),
  buttonTheme: PropTypes.oneOf(['fill', 'outline']),
  className: PropTypes.string,
  style: PropTypes.object,
  disabled: PropTypes.bool,
};

const defaultProps = {
  params: null,
  replace: false,
  prefetch: false,
  onClick: _.noop,
  target: null,
  buttonStyle: null,
  buttonTheme: 'fill',
  className: null,
  style: null,
  disabled: false,
};

export class Link extends React.PureComponent {
  handleClick = event => {
    if (this.props.onClick) this.props.onClick(event);

    if (
      !event.defaultPrevented && // onClick prevented default
      event.button === 0 && // ignore right clicks
      !this.props.target && // let browser handle "target=_blank" etc.
      !isModifiedEvent(event) // ignore clicks with modifier keys
    ) {
      event.preventDefault();

      const { replace, to, dispatch } = this.props;

      if (replace) {
        dispatch(routerActions.replace(to));
      } else {
        dispatch(routerActions.push(to));
      }
    }
  };

  render() {
    const {
      to,
      params,
      replace,
      prefetch,
      target,
      children,
      buttonStyle,
      buttonTheme,
      className,
      style,
      disabled,
    } = this.props;

    const linkClassName = cx(className, {
      [buttonStyles[`btn-${buttonStyle}`]]: _.isString(buttonStyle),
      [buttonStyles[`btn--theme-${buttonTheme}`]]: _.isString(buttonStyle),
    });

    return disabled ? (
      <span className={className}>{children}</span>
    ) : (
      <RouterLink
        to={to}
        params={params}
        replace={replace}
        prefetch={prefetch}
        passHref
      >
        <OnClick
          component="a"
          target={target}
          style={style}
          className={linkClassName}
          onCustomClick={this.handleClick}
        >
          {children}
        </OnClick>
      </RouterLink>
    );
  }
}

Link.propTypes = propTypes;
Link.defaultProps = defaultProps;

function mapDispatchToProps(dispatch) {
  return {
    dispatch,
  };
}

export default connect(null, mapDispatchToProps)(Link);
