import React from 'react';
import PropTypes from 'prop-types';
import _ from 'lodash';

import Icon from 'components/Icon';
import Link from 'containers/Link';
import './styles.scss';

function CellStringRenderer({ value }) {
  return _.isString(value) || _.isNumber(value) ? <span>{value}</span> : null;
}

CellStringRenderer.propTypes = {
  value: PropTypes.node,
};

CellStringRenderer.defaultProps = {
  value: '',
};

function CellLinkRenderer({ value }) {
  if (value.to) {
    return (
      <Link to={value.to} target="_blank">
        {value.children}
      </Link>
    );
  }
  return value.value ? <div>{value.value}</div> : null;
}

CellLinkRenderer.propTypes = {
  value: PropTypes.object,
};

CellLinkRenderer.defaultProps = {
  value: {},
};

function CellArrayRenderer({ value }) {
  const string = _.isArray(value) ? value.join(', ') : value;
  return <div>{string}</div>;
}

CellArrayRenderer.propTypes = {
  value: PropTypes.array,
};

CellArrayRenderer.defaultProps = {
  value: [],
};

function IconsRenderer({ onClick, iconProps, row }) {
  const handleClick = () => onClick(row.id);
  return (
    <button styleName="action-button" onClick={handleClick}>
      <Icon {...iconProps} />
    </button>
  );
}

IconsRenderer.propTypes = {
  iconProps: PropTypes.object.isRequired,

  onClick: PropTypes.func,
  row: PropTypes.object,
};

IconsRenderer.defaultProps = {
  onClick: null,
  row: {},
};

export {
  CellStringRenderer,
  CellLinkRenderer,
  CellArrayRenderer,
  IconsRenderer,
};
