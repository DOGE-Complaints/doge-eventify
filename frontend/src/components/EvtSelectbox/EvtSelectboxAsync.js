/**
 * EvtSelectboxAsync
 */

import React from 'react';
import PropTypes from 'prop-types';
import { injectIntl } from 'react-intl';
import Autosuggest from 'react-autosuggest';
import onClickOutside from 'react-onclickoutside';
import { Overlay } from 'react-overlays';
import shortId from 'shortid';
import cx from 'classnames';
import _ from 'lodash';

import Checkbox from 'components/Checkbox';
import Icon from 'components/Icon';
import Menu from './Menu';
import commonPropTypes, { commonDefaultProps } from './commonPropTypes';
import styles from './styles.scss';

const propTypes = {
  ...commonPropTypes,

  loadOptions: PropTypes.func,
};

const defaultProps = {
  ...commonDefaultProps,

  loadOptions: () => Promise.resolve([]),
};

const alwaysTrue = () => true;

class EvtSelectboxAsync extends React.PureComponent {
  constructor(props) {
    super(props);

    this.id = shortId.generate();

    this.state = {
      inputValue: '',
      suggestions: [],
      isLoading: false,
      showSuggestions: false,
    };

    this.cache = {};

    this.debouncedLoadSuggestions = _.debounce(this.loadSuggestions, 200);
  }

  componentDidMount() {
    this.mounted = true;
  }

  onInputFocus = e => {
    this.setState({
      showSuggestions: true,
    });

    this.props.onFocus(e);
  };

  onInputBlur = e => {
    this.setState({
      showSuggestions: false,
    });

    this.props.onBlur(e);
  };

  onInputChange = (e, { newValue }) => {
    // If click
    if (e.detail) return;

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

  onSuggestionSelected = (e, { suggestion, suggestionValue }) => {
    const { selected, getOptionValue } = this.props;

    if (selected.some(o => getOptionValue(o) === suggestionValue)) {
      return;
    }

    this.props.onSelect(suggestion);
  };

  onSuggestionsFetchRequested = ({ value, reason }) => {
    // Up/Down
    if (reason === 'suggestions-revealed') {
      return;
    }

    if (reason === 'suggestion-selected') {
      this.setState({
        inputValue: '',
        showSuggestions: true,
      });

      return;
    }

    if (reason === 'escape-pressed') {
      this.input.blur();
      this.setState({
        inputValue: '',
      });

      return;
    }

    this.debouncedLoadSuggestions(value);
  };

  onSuggestionsClearRequested = () => {};

  getSuggestionValue = suggestion => this.props.getOptionValue(suggestion);

  getInputContainerElement = () => this.inputContainer;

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

  getFinalSuggestions = () => {
    const { suggestions } = this.state;
    const { selected, getOptionValue } = this.props;

    return _.filter(suggestions, suggestion => {
      const val = getOptionValue(suggestion);
      return !selected.some(o => getOptionValue(o) === val);
    });
  };

  handleHide = () => {
    this.input.blur();
    this.setState({
      inputValue: '',
      showSuggestions: false,
    });
  };

  handleApply = e => {
    e.preventDefault();

    this.props.onApply(this.props.selected);
    this.handleHide();
  };

  handleClear = e => {
    e.preventDefault();

    this.input.focus();
    this.props.onClear();
  };

  handleClickOutside = e => {
    if (
      (this.suggestionsMenu && this.suggestionsMenu.contains(e.target)) ||
      (this.inputContainer && this.inputContainer.contains(e.target))
    )
      return;

    this.handleHide();
  };

  loadSuggestions(value) {
    const cacheKey = value.trim().toLowerCase();

    if (this.cache[cacheKey]) {
      this.setState({
        suggestions: this.cache[cacheKey],
      });
    } else {
      this.setState({
        isLoading: true,
      });

      this.props.loadOptions(value).then(suggestions => {
        if (value === this.state.inputValue) {
          this.cache[cacheKey] = suggestions;

          this.setState({
            isLoading: false,
            suggestions,
          });
        } else {
          // Ignore suggestions if input value changed
          this.setState({
            isLoading: false,
          });
        }
      });
    }
  }

  storeInputRef = autosuggest => {
    if (autosuggest !== null) {
      this.input = autosuggest.input;
    }
  };

  storeInputContainerRef = inputContainer => {
    this.inputContainer = inputContainer;
  };

  storeContainerRef = selectbox => {
    this.selectbox = selectbox;
  };

  storeSelectedCollapserRef = selectedCollapser => {
    this.selectedMenu = selectedCollapser;
  };

  storeSeggestionsMenuRef = menu => {
    this.suggestionsMenu = menu;
  };

  renderSuggestionsContainer = ({ containerProps, children }) => {
    const { onClear, onApply, noResultsIntl } = this.props;
    const { showSuggestions } = this.state;
    const clearHandlerIsFunc = _.isFunction(onClear);
    const applyHandlerIsFunc = _.isFunction(onApply);
    const menuProps = {
      show: showSuggestions,
      target: this.selectedMenu,
      storeRef: this.storeSeggestionsMenuRef,
      onApply: applyHandlerIsFunc ? this.handleApply : null,
      onClear: clearHandlerIsFunc ? this.handleClear : null,
      alignBottom: true,
      children,
      containerProps,
      noResultsIntl,
    };

    return (
      <Overlay
        placement="bottom"
        container={this.selectedMenu}
        show={this.mounted}
        rootClose={false}
        shouldUpdatePosition
      >
        <Menu {...menuProps} />
      </Overlay>
    );
  };

  renderSuggestion = (option, { selected = false }) => {
    const { getOptionLabel, getOptionValue, onUnselect, onSelect } = this.props;
    const value = getOptionValue(option);
    const checkboxName = `${this.id}-checkbox-${value}`;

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
        <Checkbox checked={selected} name={checkboxName} />
        <span styleName="suggestionLabel">{getOptionLabel(option)}</span>
      </div>
    );
  };

  renderInputOverlay() {
    const { titleIntl, selected, intl: { formatMessage } } = this.props;

    const showCounter = !_.isEmpty(selected);
    const styleName = cx('inputOverlay', {
      inputOverlayHide: this.state.showSuggestions,
    });

    return (
      <div styleName={styleName}>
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

    const inputFocusIndicatorStyleName = cx('inputFocusIndicator', {
      inputFocusIndicatorLoading: this.state.isLoading,
    });

    return (
      <div styleName={containerStyleName} ref={this.storeInputContainerRef}>
        {this.renderInputOverlay()}

        <input {...inputProps} />

        <div styleName={inputFocusIndicatorStyleName}>
          <div styleName="inputFocusIndicatorDot" />
          <div styleName="inputFocusIndicatorDot" />
          <div styleName="inputFocusIndicatorDot" />
        </div>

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

  renderSelectedMenu = () => {
    const { selected } = this.props;
    return (
      <Overlay
        placement="bottom"
        onHide={this.handleHide}
        target={this.selectbox}
        rootClose={false}
        show={this.mounted}
        shouldUpdatePosition
      >
        <Menu
          target={this.selectbox}
          storeRef={this.storeSelectedCollapserRef}
          show={this.state.showSuggestions}
        >
          {selected.length > 0
            ? selected.map(option => (
                <div styleName="suggestion" key={shortId.generate()}>
                  {this.renderSuggestion(option, { selected: true })}
                </div>
              ))
            : null}
        </Menu>
      </Overlay>
    );
  };

  render() {
    const inputProps = this.getInputProps();
    const suggestions = this.getFinalSuggestions();

    return (
      <div ref={this.storeContainerRef}>
        <Autosuggest
          id={this.id}
          ref={this.storeInputRef}
          suggestions={suggestions}
          getSuggestionValue={this.getSuggestionValue}
          onSuggestionsFetchRequested={this.onSuggestionsFetchRequested}
          onSuggestionsClearRequested={this.onSuggestionsClearRequested}
          onSuggestionSelected={this.onSuggestionSelected}
          renderInputComponent={this.renderInputComponent}
          renderSuggestionsContainer={this.renderSuggestionsContainer}
          renderSuggestion={this.renderSuggestion}
          shouldRenderSuggestions={alwaysTrue}
          inputProps={inputProps}
          alwaysRenderSuggestions={this.state.showSuggestions}
          highlightFirstSuggestion
          focusInputOnSuggestionClick
          theme={styles}
        />

        {this.renderSelectedMenu()}
      </div>
    );
  }
}

EvtSelectboxAsync.propTypes = propTypes;
EvtSelectboxAsync.defaultProps = defaultProps;

export default injectIntl(onClickOutside(EvtSelectboxAsync));
