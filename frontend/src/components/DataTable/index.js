/**
 *
 * DataTable
 *
 */

import React from 'react';
import PropTypes from 'prop-types';
import { FormattedMessage } from 'react-intl';
import shortId from 'shortid';
import _ from 'lodash';

import Checkbox from 'components/Checkbox';
import { columnShape, actionShape } from './shapes';
import Row from './Row';
import Cell from './Cell';
import TableHeader from './TableHeader';
import HeaderCell from './HeaderCell';
import { IconsRenderer } from './renderers';
import { sortRows, getWrapper } from './utils';
import './styles.scss';

const propTypes = {
  columns: PropTypes.arrayOf(columnShape).isRequired,
  data: PropTypes.arrayOf(PropTypes.object).isRequired,

  actions: PropTypes.arrayOf(actionShape),
  actionsColumnLabel: PropTypes.string,
  initialSortColumnIndex: PropTypes.number,
  initialSortOrder: PropTypes.string,
  asyncSortFunc: PropTypes.func,
};

const defaultProps = {
  actions: null,
  actionsColumnLabel: null,
  initialSortColumnIndex: 4,
  initialSortOrder: 'asc',
  asyncSortFunc: null,
};

class DataTable extends React.Component {
  constructor(props) {
    super(props);

    (this.checkedRows = []),
      (this.state = {
        data: this.props.data,
        sortColumn: this.props.initialSortColumnIndex,
        sortOrder: this.props.initialSortOrder,
      });
  }

  UNSAFE_componentWillMount() {
    if (!_.isFunction(this.props.asyncSortFunc)) {
      const columnIndex = this.state.sortColumn;
      const order = this.state.sortOrder;

      this.onRequestSort(this.state.data, columnIndex, order);
    }
  }

  UNSAFE_componentWillReceiveProps(nextProps) {
    if (_.isFunction(this.props.asyncSortFunc)) {
      this.setState({
        data: nextProps.data,
      });
    } else {
      const columnIndex = this.state.sortColumn;
      const order = this.state.sortOrder;

      this.onRequestSort(nextProps.data, columnIndex, order);
    }
  }

  onRequestSort = (data, columnIndex, order = 'asc') => {
    if (_.isFunction(this.props.asyncSortFunc)) {
      this.setState({
        sortColumn: columnIndex,
        sortOrder: order,
      });
      return this.props.asyncSortFunc(
        this.props.columns[columnIndex].sortingId,
        order,
      );
    }

    const sortFunc = this.props.columns[columnIndex].sortFunc;
    const sortedData = sortRows(
      data,
      this.props.columns,
      columnIndex,
      order,
      sortFunc,
    );

    this.setState({
      data: sortedData,
      sortColumn: columnIndex,
      sortOrder: order,
    });
    return true;
  };

  handleHeaderCellClick = columnIndex => {
    if (this.props.columns[columnIndex].sortable !== true) return null;

    const isColumnSorted = this.state.sortColumn === columnIndex;
    const isDesc = this.state.sortOrder === 'desc';
    const order = isColumnSorted && isDesc ? 'asc' : 'desc';

    this.onRequestSort(this.state.data, columnIndex, order);
    return true;
  };

  renderHeader = (columns, actionsColumnLabel) => {
    const actionsExists = _.isArray(this.props.actions);
    const getOrder = index => {
      if (index !== this.state.sortColumn) return null;
      return this.state.sortOrder;
    };

    return (
      <TableHeader>
        {this.renderHeaderCheckbox()}
        {columns.map((column, index) => {
          const ordered = getOrder(index);
          return (
            <HeaderCell
              key={shortId.generate()}
              styles={column.headerStyles}
              onHeaderCellClick={this.handleHeaderCellClick}
              column={index}
              ordered={ordered}
            >
              {column.label}
            </HeaderCell>
          );
        })}

        {actionsExists && (
          <HeaderCell styleName="cell--with-actions">
            {actionsColumnLabel}
          </HeaderCell>
        )}
      </TableHeader>
    );
  };

  renderActions = row => {
    if (!_.isArray(this.props.actions)) return null;
    const { actions } = this.props;

    return (
      <Cell styleName="cell--with-actions">
        <div styleName="actions">
          {_.isArray(actions) &&
            actions.map(action => {
              if (!action.isVisible(row)) return null;

              const withIcon = _.isObject(action.iconProps);
              const withMessage = _.isObject(action.message);

              return (
                <div className="action" key={shortId.generate()}>
                  {withIcon && (
                    <div className="action__icon">
                      <IconsRenderer
                        key={shortId.generate()}
                        {...action}
                        row={row}
                      />
                    </div>
                  )}
                  {withMessage && (
                    <div className="action__message">
                      <FormattedMessage {...action.message} />
                    </div>
                  )}
                </div>
              );
            })}
        </div>
      </Cell>
    );
  };

  getCheckboxState = id => {
    return _.includes(this.props.checkboxesState.rows, id) ? true : false;
  };

  renderHeaderCheckbox = () => {
    if (!this.props.withCheckboxes) return null;

    const checked = this.props.checkboxesState.header === 1 ? true : false;
    const indeterminate = this.props.checkboxesState.header === 2;
    const handleCheckboxChange = () => {
      this.props.onHeaderCheckboxChange();
    };
    return (
      <div styleName="checkbox-cell header__checkbox-cell">
        <Checkbox
          name="headerCheckbox"
          checked={checked}
          onChange={handleCheckboxChange}
          value="header"
          indeterminate={indeterminate}
        />
      </div>
    );
  };

  renderCheckBox = row => {
    if (!this.props.withCheckboxes) return null;

    const id = row.id;
    const checked = this.getCheckboxState(id);
    const handleCheckboxChange = () => {
      this.props.onCheckboxChange(id);
    };
    return (
      <div styleName="checkbox-cell">
        <Checkbox
          name={`checkbox_${id}`}
          checked={checked}
          onChange={handleCheckboxChange}
          value={id}
        />
      </div>
    );
  };

  renderRow = row => {
    const columns = this.props.columns;

    return (
      <Row key={row.id}>
        {this.renderCheckBox(row)}
        {columns.map(({ component, selector, styles, extraData }) => {
          const Component = _.isFunction(component)
            ? component
            : getWrapper(component);

          const value = _.isFunction(selector)
            ? selector(row)
            : _.get(row, selector);

          return (
            <Cell key={shortId.generate()} styles={styles}>
              {!_.isNil(value) ? (
                <Component value={value} {...extraData} />
              ) : null}
            </Cell>
          );
        })}
        {this.renderActions(row)}
      </Row>
    );
  };

  render() {
    const { columns } = this.props;
    const tableData = this.state.data;
    const actionsColumnLabel = this.props.actionsColumnLabel;

    return (
      <div styleName="data">
        {this.renderHeader(columns, actionsColumnLabel)}
        {tableData.map(this.renderRow)}
      </div>
    );
  }
}

DataTable.propTypes = propTypes;
DataTable.defaultProps = defaultProps;

export default DataTable;
