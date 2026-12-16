/**
 * Icon
 */

import React from 'react';
import PropTypes from 'prop-types';
import _ from 'lodash';
import fontawesome from '@fortawesome/fontawesome';
import FaIcon from '@fortawesome/react-fontawesome';

import faFacebook from '@fortawesome/fontawesome-free-brands/faFacebook';
import faFacebookF from '@fortawesome/fontawesome-free-brands/faFacebookF';
import faYoutube from '@fortawesome/fontawesome-free-brands/faYoutube';
import faLinkedinIn from '@fortawesome/fontawesome-free-brands/faLinkedinIn';

import faTrashAlt from '@fortawesome/fontawesome-free-solid/faTrashAlt';
import faPencilAlt from '@fortawesome/fontawesome-free-solid/faPencilAlt';
import faAngleLeft from '@fortawesome/fontawesome-free-solid/faAngleLeft';
import faAngleRight from '@fortawesome/fontawesome-free-solid/faAngleRight';
import faExpand from '@fortawesome/fontawesome-free-solid/faExpand';
import faSyncAlt from '@fortawesome/fontawesome-free-solid/faSyncAlt';

import faCalendarPlus from '@fortawesome/fontawesome-free-regular/faCalendarPlus';

import cx from 'classnames';

import { iconsCache } from 'icons';

import './styles.scss';

// Add FA icons
fontawesome.library.add(
  faTrashAlt,
  faPencilAlt,
  faAngleLeft,
  faAngleRight,
  faExpand,
  faSyncAlt,

  faCalendarPlus,

  faFacebook,
  faFacebookF,
  faYoutube,
  faLinkedinIn,
);

const colors = [
  'green',
  'green-light',
  'green-dark',
  'purple',
  'purple-dark',
  'orange',
  'orange-dark',
  'gray',
  'gray-light',
  'gray-dark',
  'red',
  'black',
  'inherit',
];

Icon.propTypes = {
  name: PropTypes.oneOfType([
    PropTypes.arrayOf(PropTypes.string),
    PropTypes.string,
  ]).isRequired,
  source: PropTypes.oneOf(['local', 'fa']),
  className: PropTypes.string,
  containerClassName: PropTypes.string,
  flip: PropTypes.oneOf(['horizontal', 'vertical']),
  rotate: PropTypes.oneOf([90, 180, 270]),
  size: PropTypes.oneOf(['sm', 'md', 'lg', '2x', '3x']),
  align: PropTypes.oneOf(['left', 'center', 'right']),
  fontSize: PropTypes.string,
  color: PropTypes.oneOf(colors),
  style: PropTypes.object,
  wide: PropTypes.bool,
  button: PropTypes.bool,
  value: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
  onClick: PropTypes.func,
  tabIndex: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
  disabled: PropTypes.bool,
};

Icon.defaultProps = {
  source: 'local',
  className: '',
  containerClassName: '',
  flip: null,
  rotate: null,
  size: 'sm',
  align: 'center',
  fontSize: null,
  color: 'inherit',
  style: null,
  wide: false,
  button: false,
  onClick: _.noop,
  value: '',
  tabIndex: null,
  disabled: false,
};

function Icon(props) {
  const {
    name,
    source,
    className,
    containerClassName,
    flip,
    rotate,
    size,
    align,
    fontSize,
    color,
    style,
    wide,
    button,
    value,
    onClick,
    tabIndex,
    disabled,
  } = props;

  const ContainerComponent = button ? 'button' : 'span';
  const containerStyleName = cx('container', `icon-align-${align}`, {
    'container--wide': wide,
    'container--default': _.isEmpty(containerClassName),
    'container--disabled': disabled,
  });
  const containerProps = button
    ? {
        type: 'button',
        value,
        onClick,
        style,
        tabIndex,
        disabled,
      }
    : { style };

  const iconStyleName = cx(`size-${size}`, `color-${color}`, {
    'flip-horizontal': flip === 'horizontal',
    'flip-vertical': flip === 'vertical',
    'rotate-90': rotate === 90,
    'rotate-180': rotate === 180,
    'rotate-270': rotate === 270,
  });
  const iconClassName =
    source === 'local' ? `ei-icon ei-${name} ${className}` : className;
  const iconStyle = fontSize ? { fontSize } : undefined;

  const icon =
    source === 'local' ? (
      <svg
        width="1em"
        height="1em"
        style={iconStyle}
        className={iconClassName}
        styleName={iconStyleName}
        viewBox={_.get(iconsCache, [name, 'viewBox'])}
      >
        <use xlinkHref={`#${_.get(iconsCache, [name, 'id'])}`} />
      </svg>
    ) : (
      <FaIcon
        icon={name}
        style={iconStyle}
        className={iconClassName}
        styleName={iconStyleName}
      />
    );

  return (
    <ContainerComponent
      {...containerProps}
      styleName={containerStyleName}
      className={containerClassName}
    >
      {icon}
    </ContainerComponent>
  );
}

export default Icon;
