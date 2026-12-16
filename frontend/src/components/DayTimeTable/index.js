/**
 * DayTimeTable
 */

import PropTypes from 'prop-types';

import React from 'react';
import { injectIntl, intlShape, FormattedMessage } from 'react-intl';
import shortId from 'shortid';
import _ from 'lodash';
import cx from 'classnames';

import Tooltip from 'components/Tooltip';
import { WeekDayEnum } from 'core/evt-enums';
import Checkbox from 'components/Checkbox';
import { dateTime } from 'commonMessages';
import './styles.scss';

const getRows = intl =>
  WeekDayEnum.enumValues.map(enumValue => {
    const translate = intl.formatMessage(enumValue.translate);
    const weekDayChar = translate.slice(0, 1);
    return [
      { label: weekDayChar, styleName: 'gray', tooltip: translate },
      { label: <FormattedMessage {...dateTime.before12} /> },
      { label: <FormattedMessage {...dateTime.between1218} /> },
      { label: <FormattedMessage {...dateTime.after18} /> },
    ];
  });

const rowsIndexes = _.range(WeekDayEnum.enumValues.length);
const colsIndexes = _.range(4);

const propTypes = {
  intl: intlShape.isRequired,
  onChange: PropTypes.func.isRequired,

  checkedArr: PropTypes.array,
};

const defaultProps = {
  checkedArr: [],
};

class DayTimeTable extends React.PureComponent {
  constructor(props) {
    super(props);

    this.rows = getRows(this.props.intl);
  }

  getCellId({ rowIndex, colIndex }) {
    return `${rowIndex}:${colIndex}`;
  }

  getCellsIds({ rowIndex, colIndex }) {
    let ids = [];
    if (colIndex === -1) {
      ids = colsIndexes.map(col => this.getCellId({ rowIndex, colIndex: col }));
    } else if (rowIndex === -1) {
      ids = rowsIndexes.map(row => this.getCellId({ rowIndex: row, colIndex }));
    }
    return ids;
  }

  getCheckboxProps({ rowIndex, colIndex }) {
    const { checkedArr } = this.props;
    let checked = false;
    let indeterminate = false;
    if (rowIndex < 0) {
      checked = rowsIndexes.every(row =>
        checkedArr.includes(`${row}:${colIndex}`),
      );
      indeterminate =
        !checked &&
        rowsIndexes.some(row => checkedArr.includes(`${row}:${colIndex}`));
    } else if (colIndex < 0) {
      checked = colsIndexes.every(col =>
        checkedArr.includes(`${rowIndex}:${col}`),
      );
      indeterminate =
        !checked &&
        colsIndexes.some(col => checkedArr.includes(`${rowIndex}:${col}`));
    } else {
      checked = checkedArr.includes(`${rowIndex}:${colIndex}`);
    }
    return { checked, indeterminate };
  }

  handleChange = e => {
    const { checkedArr, onChange } = this.props;
    let newCheckedArr = [...checkedArr];
    const value = e.target.value;
    const targetChecked = e.target.checked;
    const [rowIndex, colIndex] = value.split(':').map(_.toNumber);
    if (rowIndex < 0 || colIndex < 0) {
      const cellsIds = this.getCellsIds({ rowIndex, colIndex });
      newCheckedArr = targetChecked
        ? newCheckedArr.concat(cellsIds)
        : _.without(newCheckedArr, ...cellsIds);
    } else if (targetChecked) {
      newCheckedArr = newCheckedArr.concat(value);
    } else {
      newCheckedArr = _.without(newCheckedArr, value);
    }
    onChange(_.uniq(newCheckedArr));
  };

  renderHeaderCheckboxes() {
    return (
      <tr>
        <td />
        {colsIndexes.map((value, colIndex) => (
          <td key={value}>
            <div styleName="td-inner">
              <Checkbox
                {...this.getCheckboxProps({ rowIndex: -1, colIndex })}
                name={`dayTimeCheckboxCol${colIndex}`}
                onChange={this.handleChange}
                value={`-1:${colIndex}`}
              />
            </div>
          </td>
        ))}
      </tr>
    );
  }

  renderRows() {
    const { checkedArr } = this.props;
    return this.rows.map((row, rowIndex) => (
      <tr key={shortId.generate()}>
        <td>
          <div styleName="td-inner">
            <Checkbox
              {...this.getCheckboxProps({ rowIndex, colIndex: -1 })}
              name={`dayTimeCheckboxRow${rowIndex}`}
              onChange={this.handleChange}
              value={`${rowIndex}:-1`}
            />
          </div>
        </td>
        {row.map((col, colIndex) => {
          const checked = checkedArr.includes(`${rowIndex}:${colIndex}`);
          const styleName = cx('td-inner', col.styleName, {
            checked,
          });
          const id = `${rowIndex}:${colIndex}`;
          const content = (
            <div styleName={styleName}>
              <label htmlFor={id} styleName="label">
                {col.label}
                <input
                  id={id}
                  type="checkbox"
                  styleName="hidden-checkbox"
                  value={id}
                  checked={checked}
                  onChange={this.handleChange}
                />
              </label>
            </div>
          );
          return (
            <td key={shortId.generate()}>
              {col.tooltip ? (
                <Tooltip
                  getTooltipContainer={_.identity}
                  overlay={col.tooltip}
                  size="small"
                  type="dark"
                >
                  {content}
                </Tooltip>
              ) : (
                content
              )}
            </td>
          );
        })}
      </tr>
    ));
  }

  render() {
    return (
      <table styleName="table">
        <tbody>
          {this.renderHeaderCheckboxes()}
          {this.renderRows()}
        </tbody>
      </table>
    );
  }
}

DayTimeTable.propTypes = propTypes;
DayTimeTable.defaultProps = defaultProps;

export default injectIntl(DayTimeTable);
