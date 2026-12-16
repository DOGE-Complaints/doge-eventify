/**
 * Select
 */

import PropTypes from 'prop-types';

import React from 'react';
import { FormattedMessage } from 'react-intl';
import { createSelector } from 'reselect';
import ReactSelect, { Value } from 'react-select';
import stripDiacritics from 'react-select/lib/utils/stripDiacritics';
import Highlighter from 'react-highlight-words';
import cx from 'classnames';
import shortId from 'shortid';
import _, { isObject, noop } from 'lodash';

import LightTooltip from 'components/LightTooltip';
import FieldError from 'components/FieldError';
import Tag from 'components/Tag';
import Icon from 'components/Icon';
import { actionsMessages, phrases, states } from 'commonMessages';

import styles from './styles.scss';

const clearRenderer = () => (
  <Icon
    name="cross"
    containerClassName={styles['clear-icon']}
    color="gray"
    fontSize="16px"
  />
);

const defaultButtonRender = () => (
  <span styleName="add-button">
    <span styleName="add-button_icon" />
    <FormattedMessage {...actionsMessages.addNew} />
  </span>
);
const getOptionsWithButton = createSelector(
  props => props.options,
  props => props.optionButton,
  (options, optionButton) => [
    ...options,
    {
      isButton: true,
      onSelect: optionButton.onSelect,
      render: optionButton.render ? optionButton.render : defaultButtonRender,
    },
  ],
);

const propTypes = {
  ...ReactSelect.propTypes,
  highlight: PropTypes.bool,
  async: PropTypes.bool,
  searchIcon: PropTypes.bool,
  optionWithControls: PropTypes.bool,
  valueWithControls: PropTypes.bool,
  onOptionEdit: PropTypes.func,
  onOptionRemove: PropTypes.func,
  optionButton: PropTypes.object,
};

const defaultProps = {
  highlight: true,
  async: false,
  clearable: false,
  searchIcon: false,
  onChange: noop,
  optionWithControls: false,
  valueWithControls: false,
  onOptionEdit: noop,
  onOptionRemove: noop,
  optionButton: null,
  menuBuffer: 20,
  placeholder: <FormattedMessage {...actionsMessages.select} />,
  noResultsText: <FormattedMessage {...phrases.noResultsFound} />,
  loadingPlaceholder: <FormattedMessage {...states.loading} />,
  searchPromptText: <FormattedMessage {...actionsMessages.typeToSearch} />,
  clearRenderer,
};

class Select extends React.Component {
  constructor(props) {
    super(props);

    this.state = {
      active: false,
    };
  }
  onInputChange = inputValue => {
    if (this.props.onInputChange) this.props.onInputChange(inputValue);
    this.selectInputValue = inputValue;
  };

  onChange = value => {
    const { onChange } = this.props;
    if (Array.isArray(value)) {
      const valueWithoutButtons = value.filter(v => !v.isButton);
      onChange(valueWithoutButtons);
    } else if (isObject(value)) {
      if (!value.isButton) onChange(value);
    } else {
      onChange(value);
    }

    if (this.select) this.select.closeMenu();
  };

  menuRenderer = params => {
    const {
      focusedOption,
      instancePrefix,
      onFocus,
      onSelect,
      optionClassName,
      optionComponent,
      optionRenderer,
      options,
      valueArray,
      valueKey,
      onOptionRef,
    } = params;

    const Option = optionComponent;

    return options.map((option, i) => {
      const isButton = option.isButton;
      const isSelected = valueArray && valueArray.indexOf(option) > -1;
      const isFocused = option === focusedOption;
      const optionClass = cx(optionClassName, {
        'Select-option': true,
        'is-selected': isSelected,
        'is-focused': isFocused,
        'is-disabled': option.disabled,
        [styles['is-button']]: isButton,
      });
      const handleSelect = isButton ? option.onSelect : onSelect;
      const optionContent = isButton
        ? option.render(option, i)
        : optionRenderer(option, i);

      return (
        <Option
          className={optionClass}
          instancePrefix={instancePrefix}
          isDisabled={option.disabled}
          isFocused={isFocused}
          isSelected={isSelected}
          key={`option-${option[valueKey]}`}
          onFocus={onFocus}
          onSelect={handleSelect}
          option={option}
          optionIndex={i}
          ref={ref => {
            onOptionRef(ref, isFocused);
          }}
        >
          {optionContent}
        </Option>
      );
    });
  };

  filterOptions = (options, filterVal, excludeOptions, props) => {
    let filterValue = filterVal;
    if (props.ignoreAccents) {
      filterValue = stripDiacritics(filterValue);
    }

    if (props.ignoreCase) {
      filterValue = filterValue.toLowerCase();
    }

    let excludeOptionsValues;
    if (excludeOptions) {
      excludeOptionsValues = excludeOptions.map(i => i[props.valueKey]);
    }

    return options.filter(option => {
      if (option.isButton || option.passFilter) return true;
      if (
        excludeOptionsValues &&
        excludeOptionsValues.indexOf(option[props.valueKey]) > -1
      )
        return false;
      if (props.filterOption)
        return props.filterOption.call(this, option, filterValue);
      if (!filterValue) return true;
      let valueTest = String(option[props.valueKey]);
      let labelTest = String(option[props.labelKey]);
      if (props.ignoreAccents) {
        if (props.matchProp !== 'label') valueTest = stripDiacritics(valueTest);
        if (props.matchProp !== 'value') labelTest = stripDiacritics(labelTest);
      }
      if (props.ignoreCase) {
        if (props.matchProp !== 'label') valueTest = valueTest.toLowerCase();
        if (props.matchProp !== 'value') labelTest = labelTest.toLowerCase();
      }
      return props.matchPos === 'start'
        ? (props.matchProp !== 'label' &&
            valueTest.substr(0, filterValue.length) === filterValue) ||
            (props.matchProp !== 'value' &&
              labelTest.substr(0, filterValue.length) === filterValue)
        : (props.matchProp !== 'label' &&
            valueTest.indexOf(filterValue) >= 0) ||
            (props.matchProp !== 'value' &&
              labelTest.indexOf(filterValue) >= 0);
    });
  };

  optionWithControlsRenderer = option => {
    const { highlight, onOptionEdit, onOptionRemove, disabled } = this.props;
    const value = highlight ? this.renderHighlighter(option) : option.value;
    const optionRemoveHandle = e => {
      e.preventDefault();
      e.stopPropagation();
      onOptionRemove(option);
    };
    const optionEditHandle = e => {
      e.preventDefault();
      e.stopPropagation();
      onOptionEdit(option);
    };
    return (
      <div styleName="option-inner">
        <div styleName="option-inner_value">{value}</div>
        <div styleName="option-inner_controls">
          <button
            type="button"
            styleName="option-inner_controls_button"
            onMouseDown={optionRemoveHandle}
            onTouchStart={optionRemoveHandle}
            disabled={disabled}
          >
            <Icon name="trash-alt" source="fa" />
          </button>
          <button
            type="button"
            styleName="option-inner_controls_button"
            onMouseDown={optionEditHandle}
            onTouchStart={optionEditHandle}
            disabled={disabled}
          >
            <Icon name="pencil-alt" source="fa" />
          </button>
        </div>
      </div>
    );
  };

  tagValueRenderer = params => {
    const { valueWithControls, onOptionEdit, disabled } = this.props;
    const tag = <Tag {...params} styleName="tag" />;
    if (valueWithControls) {
      const valueRemoveHandle = e => {
        e.preventDefault();
        e.stopPropagation();
        params.onRemove(params.value);
        this.forceUpdate();
      };
      const valueEditHandle = e => {
        e.preventDefault();
        e.stopPropagation();
        onOptionEdit(params.value);
      };

      return <div styleName="tag-value">{tag}</div>;
    }
    return tag;
  };

  handleFocus = e => {
    const { onFocus } = this.props;
    if (onFocus) onFocus(e);
    this.setState({
      active: true,
    });
  };

  handleBlur = e => {
    const { onBlur } = this.props;
    if (onBlur) onBlur(e);
    this.setState({
      active: false,
    });
  };

  refContainer = container => {
    this.containerElement = container;
  };

  storeRefSelect = select => {
    if (!select) return;

    if (this.props.async || this.props.creatable) {
      this.select = select.select;
    } else {
      this.select = select;
    }
  };

  renderHighlighter = option => {
    const labelKey = this.props.labelKey || 'label';
    const { optionTextExtract } = this.props;
    const text = optionTextExtract
      ? optionTextExtract(option)
      : option[labelKey];
    return _.isObject(text) ? (
      text
    ) : (
      <Highlighter
        searchWords={[this.selectInputValue]}
        textToHighlight={text}
        highlightTag="span"
        highlightClassName={styles.highlight}
      />
    );
  };

  renderSearchIcon = () => {
    const styleName = cx('search-icon', {
      'search-icon--hide': this.props.value,
    });
    return <span className="ei-icon ei-search" styleName={styleName} />;
  };

  render() {
    const {
      optionButton,
      optionWithControls,
      highlight,
      async,
      creatable,
      searchIcon,
      tooltip,
      id,
      staticMenuPosition,
      error,
      invalid,
      ...restProps
    } = this.props;

    this.tooltipId = shortId.generate();
    const containerTooltipProps = isObject(tooltip)
      ? {
          'data-tip': true,
          'data-for': this.tooltipId,
        }
      : null;

    const overrides = {
      onChange: this.onChange,
      onFocus: this.handleFocus,
      onBlur: this.handleBlur,
      menuRenderer: this.menuRenderer,
      filterOptions: this.filterOptions,
      valueComponent: restProps.multi ? this.tagValueRenderer : Value,
    };
    if (highlight || optionWithControls) {
      overrides.optionRenderer = optionWithControls
        ? this.optionWithControlsRenderer
        : this.renderHighlighter;
      overrides.onInputChange = this.onInputChange;
    }
    if (searchIcon) {
      overrides.arrowRenderer = this.renderSearchIcon;
    }
    if (optionButton) {
      overrides.options = getOptionsWithButton(this.props);
    }

    let inputProps;
    if (id) inputProps = { id };

    const componentProps = {
      ...restProps,
      ...overrides,
      scrollMenuIntoView: true,
      inputProps,
      invalid,
      shouldKeyDownEventCreateNewOption: ({ keyCode }) => {
        switch (keyCode) {
          case 9: // TAB
          case 13: // ENTER
            return true;
          default:
            return false;
        }
      },
    };

    let Component = ReactSelect;
    if (async) {
      Component = ReactSelect.Async;
    } else if (creatable) {
      Component = ReactSelect.Creatable;
    }

    const containerStyleName = cx('container', {
      'static-menu-position': staticMenuPosition,
      'container--invalid': invalid,
    });

    return (
      <div
        styleName={containerStyleName}
        {...containerTooltipProps}
        ref={this.refContainer}
      >
        <Component {...componentProps} openOnFocus ref={this.storeRefSelect} />

        {invalid &&
          (_.isObject(error) || _.isString(error)) && (
            <FieldError>{error}</FieldError>
          )}

        {isObject(tooltip) && (
          <LightTooltip
            {...tooltip}
            target={this.containerElement}
            container={this.containerElement}
            show={this.state.active}
          />
        )}
      </div>
    );
  }
}

Select.propTypes = propTypes;
Select.defaultProps = defaultProps;

export default Select;
