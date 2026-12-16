import React from 'react';
import PropTypes from 'prop-types';
import { noop } from 'lodash';
import cx from 'classnames';

import './styles.scss';

function HeaderCell({
  children,
  styles,
  onHeaderCellClick,
  column,
  ordered,
  className,
}) {
  const onClick = onHeaderCellClick
    ? () => {
        onHeaderCellClick(column);
      }
    : null;

  const arrowStyleName = cx({
    'arrow-up': ordered === 'asc',
    'arrow-down': ordered === 'desc',
  });

  return (
    <div
      styleName="cell"
      className={className}
      onClick={onClick}
      role="button"
      tabIndex={0}
      style={styles}
    >
      <div styleName="cell__inner">
        <div styleName="header__sorted-cell">
          {children}
          <div styleName={arrowStyleName} />
        </div>
      </div>
    </div>
  );
}

HeaderCell.propTypes = {
  children: PropTypes.node.isRequired,

  styles: PropTypes.object,
  onHeaderCellClick: PropTypes.func,
  column: PropTypes.number,
  ordered: PropTypes.string,
  className: PropTypes.string,
};

HeaderCell.defaultProps = {
  styles: {},
  onHeaderCellClick: noop,
  column: null,
  ordered: null,
  className: null,
};

export default HeaderCell;
