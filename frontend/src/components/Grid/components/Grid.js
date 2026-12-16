import PropTypes from 'prop-types';
import React from 'react';
import createProps from '../createProps';
import getClass from '../classNames';

const propTypes = {
  className: PropTypes.string,
  tagName: PropTypes.string,
  wide: PropTypes.bool,
  children: PropTypes.node.isRequired,
  maxWidth: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
};

const defaultProps = {
  wide: false,
  className: '',
  tagName: 'div',
  maxWidth: null,
};

export default function Grid({ wide, maxWidth, ...restProps }) {
  const containerClass = wide
    ? getClass('container--wide')
    : getClass('container');
  const classNames = [restProps.className, containerClass];
  const style = {
    maxWidth,
  };
  const props = {
    ...restProps,
    style,
  };

  return React.createElement(
    props.tagName,
    createProps(propTypes, props, classNames),
  );
}

Grid.propTypes = propTypes;
Grid.defaultProps = defaultProps;
