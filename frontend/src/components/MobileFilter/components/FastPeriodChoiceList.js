/**
 * MobileFilterFastPeriodChoiceList
 */

import React from 'react';
import { Fields } from 'redux-form';

import MobileHorizontalList from 'components/MobileHorizontalList';
import CheckboxButton from './CheckboxButton';
import { UI } from '../constants';
import styles from '../styles.scss';

const propTypes = {};
const defaultProps = {};

class MobileFilterFastPeriodChoiceList extends React.PureComponent {
  renderCheckboxButton = ({
    dateFrom: dateFromField,
    dateTo: dateToField,
    itemProps,
  }) => {
    const dateFrom = dateFromField.input.value;
    const dateTo = dateToField.input.value;
    const checked = dateFrom === itemProps.from && dateTo === itemProps.to;
    const onChange = e => {
      if (e.target.checked) {
        dateFromField.input.onChange(itemProps.from);
        dateToField.input.onChange(itemProps.to);
      } else {
        dateFromField.input.onChange(null);
        dateToField.input.onChange(null);
      }
    };

    return (
      <CheckboxButton
        {...itemProps}
        key={itemProps.name}
        onChange={onChange}
        checked={checked}
      />
    );
  };

  renderItem = props => {
    return (
      <Fields
        key={props.name}
        names={['dateFrom', 'dateTo']}
        component={this.renderCheckboxButton}
        itemProps={props}
      />
    );
  };

  render() {
    return (
      <MobileHorizontalList
        items={UI.periodFastChoices}
        renderItem={this.renderItem}
        itemClassName={styles['checkbox-button-list__item']}
        wrapperClassName={styles['checkbox-button-list']}
      />
    );
  }
}

MobileFilterFastPeriodChoiceList.propTypes = propTypes;
MobileFilterFastPeriodChoiceList.defaultProps = defaultProps;

export default MobileFilterFastPeriodChoiceList;
