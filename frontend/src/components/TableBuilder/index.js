/**
 * TableBuilder
 */

import PropTypes from 'prop-types';

import React from 'react';
import _ from 'lodash';
import shortId from 'shortid';
import cx from 'classnames';

import { Row, Col } from 'components/Grid';
import './styles.scss';

function Table({ disabled, ...props }) {
  const styleName = cx('table', {
    'table--disabled': disabled,
  });
  return <div {...props} styleName={styleName} />;
}

function TableBody(props) {
  return <div {...props} styleName="table-body" />;
}

function TableHeader(props) {
  return <div {...props} styleName="table-header" />;
}

function TableHeaderCell(props) {
  return <Col {...props} styleName="table-header-cell" />;
}

function TableRow(props) {
  return <Row {...props} styleName="table-row" />;
}

function TableCell(props) {
  return <Col {...props} styleName="table-cell" />;
}

class TableBuilder extends React.PureComponent {
  render() {
    const { rows, columns, rowsProps, cellsProps, disabled } = this.props;
    const flatRows = _.flatten(rows);
    return (
      <Table disabled={disabled}>
        <TableHeader>
          <TableRow {...rowsProps}>
            {columns.map((column, index) => {
              const cellProps = Array.isArray(cellsProps)
                ? cellsProps[index]
                : cellsProps;
              return (
                <TableHeaderCell {...cellProps} key={shortId.generate()}>
                  {column.label}
                </TableHeaderCell>
              );
            })}
          </TableRow>
        </TableHeader>
        <TableBody>
          {flatRows.map(row => (
            <TableRow {...rowsProps} key={row.id} data-form-control>
              {columns.map((column, index) => {
                const cellProps = Array.isArray(cellsProps)
                  ? cellsProps[index]
                  : cellsProps;
                const cellKey = `${row.id}-${index}`;
                return (
                  <TableCell {...cellProps} {...column.cellProps} key={cellKey}>
                    {column.cell(row.cells)}
                  </TableCell>
                );
              })}
            </TableRow>
          ))}
        </TableBody>
      </Table>
    );
  }
}

TableBuilder.propTypes = {
  rows: PropTypes.array.isRequired,
  columns: PropTypes.arrayOf(PropTypes.object).isRequired,
  rowsProps: PropTypes.object,
  cellsProps: PropTypes.oneOfType([PropTypes.object, PropTypes.array]),
  disabled: PropTypes.bool,
};

TableBuilder.defaultProps = {
  disabled: false,
};

export { Table, TableHeader, TableHeaderCell, TableBody, TableRow, TableCell };
export default TableBuilder;
