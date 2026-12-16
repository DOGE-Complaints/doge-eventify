/**
 * MobileFilterCheckboxList
 */

import React from 'react';
import PropTypes from 'prop-types';
import _ from 'lodash';

import Checkbox from './Checkbox';
import '../styles.scss';

const propTypes = {
  input: PropTypes.object.isRequired,
  items: PropTypes.arrayOf(PropTypes.object).isRequired,

  columns: PropTypes.number,
};

const defaultProps = {
  columns: 1,
};

const getItemStyle = columns => {
  const columnWidth = columns > 1 ? `${100 / columns}%` : '100%';
  return {
    width: columnWidth,
    maxWidth: columnWidth,
    minWidth: columnWidth,
  };
};

const arrayContainsArray = (superset, subset) => {
  return subset.every(function(value) {
    return superset.indexOf(value) >= 0;
  });
};

class MobileFilterCheckboxList extends React.PureComponent {
  constructor(props) {
    super(props);

    this.itemStyle = getItemStyle(props.columns);
  }

  UNSAFE_componentWillReceiveProps(nextProps) {
    if (this.props.columns !== nextProps.columns) {
      this.itemStyle = getItemStyle(nextProps.columns);
    }
  }

  handleChange = e => {
    const { input } = this.props;
    const targetValue = _.split(e.target.value, ',');

    if (e.target.checked) {
      input.onChange(_.filter([...input.value, ...targetValue]));
    } else {
      input.onChange(_.without(input.value, ...targetValue));
    }
  };

  renderItem = (item, index) => {
    const { input: { value = [] } } = this.props;
    const parsedValue = _.split(item.value, ',');

    return (
      <div key={index} styleName="checkbox-list__item" style={this.itemStyle}>
        <Checkbox
          {...item}
          onChange={this.handleChange}
          checked={arrayContainsArray(value, parsedValue)}
        />
      </div>
    );
  };

  render() {
    const { items, columns } = this.props;
    let finalItems = items;

    if (columns > 1) {
      const cols = _.chunk(items, Math.ceil(items.length / columns));
      const rows = _.zip(...cols);
      finalItems = _.flatMap(rows).filter(_.isObject);
    }

    return (
      <div styleName="checkbox-list">{_.map(finalItems, this.renderItem)}</div>
    );
  }
}

MobileFilterCheckboxList.propTypes = propTypes;
MobileFilterCheckboxList.defaultProps = defaultProps;

export default MobileFilterCheckboxList;
