/**
 * EvtSelectbox
 */

import React from 'react';
import PropTypes from 'prop-types';
import { injectIntl } from 'react-intl';
import Autosuggest from 'react-autosuggest';
import onClickOutside from 'react-onclickoutside';
import { Overlay } from 'react-overlays';
import { compose } from 'recompose';
import shortId from 'shortid';
import cx from 'classnames';
import _ from 'lodash';

import { actionsMessages } from 'commonMessages';
import { withViewport } from 'core/responsive';
import Checkbox from 'components/Checkbox';
import Icon from 'components/Icon';
import fuzzysearch from 'utils/fuzzysearch';
import OverlayMenuContainer from './OverlayMenuContainer';
import commonPropTypes, { commonDefaultProps } from './commonPropTypes';
import styles from './styles.scss';

const propTypes = {
  ...commonPropTypes,

  viewport: PropTypes.object.isRequired,

  options: PropTypes.arrayOf(PropTypes.object),
  searchKeys: PropTypes.arrayOf(PropTypes.string),
  initialVisibleOptionsCount: PropTypes.number,
  overlayWidth: PropTypes.oneOf(['initial', 'x2']),
};

const defaultProps = {
  ...commonDefaultProps,

  options: [],
  searchKeys: ['label', 'value'],
  initialVisibleOptionsCount: 4,
  overlayWidth: 'initial',
};

// For define empty results state
const placeholderSecret = Symbol('placeholder');
const placeholderOption = { [placeholderSecret]: true };
const noResultsFallbackOptions = [placeholderOption];
const isPlaceholder = option => _.has(option, placeholderSecret);

const alwaysTrue = () => true;

const escapeRegexCharacters = (str = '') =>
  str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// Return options without selected and placeholders
const filterOptions = ({
  options = [],
  selected = [],
  extraValues = [],
  getOptionValue,
}) => {
  const withoutPlaceholders = _.reject(options, isPlaceholder);
  const filteredByExtraValues = _.reject(withoutPlaceholders, o =>
    extraValues.includes(getOptionValue(o)),
  );
  return _.xorBy(selected, filteredByExtraValues, getOptionValue);
};

class EvtSelectbox extends React.PureComponent {
  constructor(props) {
    super(props);

    this.id = shortId.generate();

    this.state = {
      inputValue: '',
      suggestions: filterOptions(this.props),
      showSuggestions: false,
      showAllAvailableOptions: false,
    };
  }

  UNSAFE_componentWillReceiveProps(nextProps) {
    const { selected, getOptionValue } = this.props;
    if (!_.isEqualWith(nextProps.selected, selected, getOptionValue)) {
      this.setState({
        suggestions: filterOptions(nextProps),
      });
    }
  }

  onInputChange = (e, { newValue, method }) => {
    // If click
    if (e.detail) return;

    // Up/down, enter, escape
    if (method !== 'type') {
      const { options, getOptionLabel, getOptionValue } = this.props;
      const option = _.find(options, o => getOptionValue(o) === newValue);

      if (_.isObject(option)) {
        this.setState({
          inputValue: getOptionLabel(option),
        });
      }

      return;
    }

    this.setState({
      inputValue: newValue,
    });
  };

  onInputKeyDown = e => {
    const deleteLastAddedOption = _.every([
      e.key === 'Backspace',
      _.isEmpty(this.state.inputValue),
      !_.isEmpty(this.props.selected),
    ]);

    if (deleteLastAddedOption)
      this.props.onUnselect(_.last(this.props.selected));
  };

  onInputFocus = e => this.props.onFocus(e);

  onInputBlur = e => this.props.onBlur(e);

  onInputClear = e => {
    e.preventDefault();

    this.input.focus();

    this.setState({
      inputValue: '',
      suggestions: filterOptions(this.props),
      showSuggestions: true,
    });
  };

  onSuggestionSelected = (e, { suggestion }) => {
    if (isPlaceholder(suggestion)) return;

    this.props.onSelect(suggestion);
  };

  onSuggestionsFetchRequested = ({ value, reason }) => {
    if (reason === 'suggestion-selected') {
      const { isMobile } = this.props.viewport;

      this.setState({
        inputValue: '',
        suggestions: isMobile
          ? [] // On mobile auto close selectbox on select
          : filterOptions({ ...this.props, extraValues: [value] }),
        showSuggestions: !isMobile,
      });

      // On mobile auto close selectbox on select
      if (isMobile) {
        _.delay(() => this.input.blur(), 80);
      }

      return;
    }

    if (reason === 'input-focused') {
      this.setState({
        inputValue: '',
        suggestions: filterOptions(this.props),
        showSuggestions: true,
      });

      return;
    }

    if (reason === 'escape-pressed') {
      this.input.blur();
      this.setState({
        inputValue: '',
        suggestions: [],
        showSuggestions: false,
      });

      return;
    }

    this.setState({
      suggestions: this.getSuggestions(value),
    });
  };

  onSuggestionsClearRequested = () => {
    this.setState({
      inputValue: '',
      suggestions: filterOptions(this.props),
    });
  };

  getSuggestions = value => {
    // If input empty show all options
    if (!_.isString(value)) return filterOptions(this.props);

    const escapedValue = escapeRegexCharacters(value.trim().toLowerCase());

    if (escapedValue === '') {
      return [];
    }

    const { searchKeys } = this.props;
    const options = filterOptions(this.props);

    return options.filter(o =>
      _.some(searchKeys, key => {
        const val = _.toString(_.get(o, key, '')).toLowerCase();
        return fuzzysearch(escapedValue, val);
      }),
    );
  };

  getSuggestionValue = suggestion => this.props.getOptionValue(suggestion);

  getInputProps() {
    const { intl: { formatMessage }, inputPlaceholderIntl } = this.props;

    return {
      type: 'search',
      value: this.state.inputValue,
      onChange: this.onInputChange,
      onFocus: this.onInputFocus,
      onBlur: this.onInputBlur,
      onKeyDown: this.onInputKeyDown,
      placeholder: formatMessage(inputPlaceholderIntl),
    };
  }

  getInputContainerElement = () => this.inputContainer;

  handleClickOutside = e => {
    if (
      (this.menu && this.menu.contains(e.target)) ||
      (this.inputContainer && this.inputContainer.contains(e.target))
    )
      return;

    this.input.blur();
    this.setState({
      inputValue: '',
      suggestions: [],
      showSuggestions: false,
    });
  };

  handleApply = e => {
    e.preventDefault();

    this.props.onApply(this.props.selected);
    this.input.blur();
    this.setState({
      inputValue: '',
      suggestions: [],
      showSuggestions: false,
    });
  };

  handleClear = e => {
    e.preventDefault();

    this.input.focus();
    this.props.onClear();
  };

  handleShowMoreClick = e => {
    e.preventDefault();

    this.input.focus();
    this.setState({
      showAllAvailableOptions: true,
    });
  };

  handleHide = () => {
    this.input.blur();
    this.setState({
      inputValue: '',
      suggestions: [],
      showSuggestions: false,
    });
  };

  storeInputRef = autosuggest => {
    if (autosuggest !== null) {
      this.input = autosuggest.input;
    }
  };

  storeInputContainerRef = inputContainer => {
    this.inputContainer = inputContainer;
  };

  renderNoResultsMessage() {
    const { noResultsIntl, intl: { formatMessage } } = this.props;

    return (
      <div styleName="noResultsMessage">{formatMessage(noResultsIntl)}</div>
    );
  }

  renderSuggestionsContainer = ({ containerProps, children }) => {
    const {
      options,
      selected,
      onClear,
      onApply,
      initialVisibleOptionsCount,
      intl: { formatMessage },
      overlayWidth,
    } = this.props;
    const {
      showAllAvailableOptions,
      suggestions,
      showSuggestions,
    } = this.state;
    const clearHandlerIsFunc = _.isFunction(onClear);
    const applyHandlerIsFunc = _.isFunction(onApply);
    const allSelected = selected.length === options.length;
    const displayShowMoreButton = _.every([
      !showAllAvailableOptions,
      suggestions.length > initialVisibleOptionsCount,
    ]);
    const storeMenuRef = menu => {
      containerProps.ref(menu);
      this.menu = menu;
    };

    return (
      <Overlay
        placement="bottom"
        onHide={this.handleHide}
        target={this.getInputContainerElement}
        show={showSuggestions}
        shouldUpdatePosition
        rootClose={false}
      >
        <OverlayMenuContainer
          target={this.inputContainer}
          overlayWidth={overlayWidth}
        >
          <div {...containerProps} ref={storeMenuRef}>
            {!_.isEmpty(selected) && (
              <div styleName="suggestionsContainerSection">
                {selected.map(option => (
                  <div styleName="suggestion" key={shortId.generate()}>
                    {this.renderSuggestion(option, { selected: true })}
                  </div>
                ))}
              </div>
            )}

            <div styleName="suggestionsContainerSection">
              {allSelected ? this.renderNoResultsMessage() : children}
            </div>

            {displayShowMoreButton && (
              <button
                styleName="button showMoreButton"
                type="button"
                onClick={this.handleShowMoreClick}
              >
                {formatMessage(actionsMessages.showMore)}
              </button>
            )}

            {(clearHandlerIsFunc || applyHandlerIsFunc) && (
              <div styleName="suggestionsContainerFooter">
                {clearHandlerIsFunc && (
                  <button
                    styleName="button"
                    type="button"
                    onClick={this.handleClear}
                  >
                    {formatMessage(actionsMessages.clearText)}
                  </button>
                )}

                {applyHandlerIsFunc && (
                  <button
                    styleName="button"
                    type="button"
                    onClick={this.handleApply}
                    onMouseDown={this.handleApply}
                  >
                    {formatMessage(actionsMessages.applyText)}
                  </button>
                )}
              </div>
            )}
          </div>
        </OverlayMenuContainer>
      </Overlay>
    );
  };

  renderSuggestion = (option, { selected = false }) => {
    const {
      getOptionLabel,
      getOptionValue,
      onUnselect,
      onSelect,
      showOptionCheckbox,
    } = this.props;
    const value = getOptionValue(option);
    const checkboxName = `${this.id}-checkbox-${value}`;

    if (isPlaceholder(option)) {
      return this.renderNoResultsMessage();
    }

    const onMouseDown = e => {
      e.preventDefault();
      e.stopPropagation();

      if (selected) {
        onUnselect(option);
      } else {
        onSelect(option);
      }

      return false;
    };

    return (
      <div
        styleName="suggestionWrap"
        role="button"
        tabIndex={0}
        onMouseDown={onMouseDown}
      >
        {showOptionCheckbox && (
          <Checkbox checked={selected} name={checkboxName} />
        )}

        <span styleName="suggestionLabel">{getOptionLabel(option)}</span>
      </div>
    );
  };

  renderInputOverlay() {
    const { titleIntl, selected, intl: { formatMessage } } = this.props;
    const { showSuggestions } = this.state;

    const showCounter = !_.isEmpty(selected);
    const overlayStyleName = cx('inputOverlay', {
      inputOverlayHide: showSuggestions,
    });

    return (
      <div styleName={overlayStyleName}>
        <span styleName="inputOverlayTitle">{formatMessage(titleIntl)}</span>

        {showCounter && (
          <span styleName="inputOverlayCounter">
            <span styleName="inputOverlayCounterVal">{selected.length}</span>
          </span>
        )}

        {!showCounter && (
          <Icon
            name="arrow-down"
            color="green"
            fontSize="16px"
            containerClassName={styles.inputOverlayArrow}
          />
        )}
      </div>
    );
  }

  renderInputComponent = inputProps => {
    const { embeddedVariant } = this.props;
    const containerStyleName = cx('inputContainer', {
      inputContainerEmbedded: embeddedVariant,
    });

    return (
      <div styleName={containerStyleName} ref={this.storeInputContainerRef}>
        {this.renderInputOverlay()}

        <input {...inputProps} />

        <div styleName="inputFocusIndicator" />

        <Icon
          name="cross"
          color="gray"
          fontSize="16px"
          containerClassName={styles.inputClearButton}
          onClick={this.handleHide}
          button
        />
      </div>
    );
  };

  render() {
    const {
      suggestions,
      inputValue,
      showSuggestions,
      showAllAvailableOptions,
    } = this.state;
    const { initialVisibleOptionsCount } = this.props;
    const inputProps = this.getInputProps();
    let suggestionsToRender = _.isEmpty(inputValue)
      ? filterOptions(this.props)
      : suggestions;

    if (!showAllAvailableOptions) {
      suggestionsToRender = suggestionsToRender.slice(
        0,
        initialVisibleOptionsCount,
      );
    }

    if (_.isEmpty(suggestionsToRender)) {
      suggestionsToRender = noResultsFallbackOptions;
    }

    return (
      <Autosuggest
        id={this.id}
        ref={this.storeInputRef}
        suggestions={suggestionsToRender}
        getSuggestionValue={this.getSuggestionValue}
        onSuggestionsFetchRequested={this.onSuggestionsFetchRequested}
        onSuggestionsClearRequested={this.onSuggestionsClearRequested}
        onSuggestionSelected={this.onSuggestionSelected}
        renderInputComponent={this.renderInputComponent}
        renderSuggestionsContainer={this.renderSuggestionsContainer}
        renderSuggestion={this.renderSuggestion}
        shouldRenderSuggestions={alwaysTrue}
        inputProps={inputProps}
        alwaysRenderSuggestions={showSuggestions}
        highlightFirstSuggestion
        focusInputOnSuggestionClick
        theme={styles}
      />
    );
  }
}

EvtSelectbox.propTypes = propTypes;
EvtSelectbox.defaultProps = defaultProps;

export default compose(withViewport(), injectIntl, onClickOutside)(
  EvtSelectbox,
);
