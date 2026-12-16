import React from 'react';
import PropTypes from 'prop-types';
import { Field } from 'redux-form';
import _ from 'lodash';

import { messageShape } from 'core/evt-prop-types';
import EvtSelectbox from 'components/EvtSelectbox';
import { EvtSelectboxAsync } from 'components/EvtSelectbox';

import './selectbox.scss';

const propTypes = {
  name: PropTypes.string.isRequired,

  selectboxValues: PropTypes.object,
  labelIntl: messageShape,
  onUpdate: PropTypes.func,
  loadOptions: PropTypes.func,
  options: PropTypes.arrayOf(PropTypes.object),
  searchKeys: PropTypes.arrayOf(PropTypes.string),
};

const defaultProps = {
  selectboxValues: {},
  labelIntl: {},
  onUpdate: null,
  loadOptions: null,
  options: [],
  searchKeys: [],
};

class FilterToolBarSelectbox extends React.PureComponent {
  getOptionLabel = value =>
    this.props.selectboxValues[this.props.name].labelSelector(value);

  getOptionValue = value => value.id;

  renderSelectbox = ({ input }) => {
    const {
      loadOptions,
      onUpdate,
      name,
      labelIntl,
      options,
      searchKeys,
    } = this.props;
    const { onChange, value } = input;
    const parsedValue = _.isArray(value) ? value : [];
    const handleClear = () => onChange(null);
    const handleSelect = v => onChange(parsedValue.concat(v));
    const handleUnselect = option => {
      onChange(parsedValue.filter(o => o.id !== option.id));
    };

    return _.isFunction(loadOptions) ? (
      <EvtSelectboxAsync
        titleIntl={labelIntl}
        selected={parsedValue}
        onApply={onUpdate}
        onClear={handleClear}
        onSelect={handleSelect}
        onUnselect={handleUnselect}
        onBlur={onUpdate}
        getOptionValue={this.getOptionValue}
        getOptionLabel={this.getOptionLabel}
        loadOptions={val => loadOptions(val, name)}
        embeddedVariant
      />
    ) : (
      <EvtSelectbox
        titleIntl={labelIntl}
        options={options}
        selected={parsedValue}
        onApply={onUpdate}
        onClear={handleClear}
        onSelect={handleSelect}
        onUnselect={handleUnselect}
        onBlur={onUpdate}
        searchKeys={searchKeys}
        getOptionValue={this.getOptionValue}
        getOptionLabel={this.getOptionLabel}
        embeddedVariant
      />
    );
  };

  render() {
    return (
      <div styleName="selectbox">
        <Field name={this.props.name} component={this.renderSelectbox} />
      </div>
    );
  }
}

FilterToolBarSelectbox.propTypes = propTypes;
FilterToolBarSelectbox.defaultProps = defaultProps;

export default FilterToolBarSelectbox;
