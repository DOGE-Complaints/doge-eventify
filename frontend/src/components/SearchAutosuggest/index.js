/**
 * SearchAutosuggest
 */

import React from 'react';
import PropTypes from 'prop-types';
import { connect } from 'react-redux';
import Autosuggest from 'react-autosuggest';
import Highlighter from 'react-highlight-words';
import onClickOutside from 'react-onclickoutside';
import { Portal } from 'react-overlays';
import shortId from 'shortid';
import _ from 'lodash';

import { eventActions } from 'services/api/actions';
import { routerActions } from 'core/router';
import { messageShape } from 'core/evt-prop-types';
import { actionsMessages } from 'commonMessages';
import SearchInput from 'components/SearchInput';
import styles from './styles.scss';

const propTypes = {
  loadSuggestions: PropTypes.func.isRequired,
  push: PropTypes.func.isRequired,
  name: PropTypes.string.isRequired,

  placeholderIntl: messageShape,
  value: PropTypes.string,
  onApply: PropTypes.func,
  onClear: PropTypes.func,
  onChange: PropTypes.func,
  onUpdate: PropTypes.func,
  overlayContainer: PropTypes.object,
  filterString: PropTypes.string,
  openSuggestionInNewTab: PropTypes.bool,
};

const defaultProps = {
  placeholderIntl: actionsMessages.typeToSearch,
  value: '',
  onApply: null,
  onClear: null,
  onChange: null,
  onUpdate: null,
  overlayContainer: null,
  filterString: '',
  openSuggestionInNewTab: false,
};

class SearchAutosuggest extends React.PureComponent {
  constructor(props) {
    super(props);

    this.id = shortId.generate();

    this.state = {
      suggestions: [],
      isLoading: false,
      showSuggestions: false,
    };
  }

  componentDidMount() {
    this.mounted = true;
  }

  onInputFocus = () => {
    this.setState({
      showSuggestions: true,
    });
  };

  onInputBlur = () => {
    this.setState({
      showSuggestions: false,
    });
  };

  onInputChange = e => {
    // If click
    if (e.detail) return;

    this.props.onChange(e);
  };

  onInputKeyDown = e => {
    if (e.keyCode === 13) {
      this.props.onApply();
    }
  };

  onSuggestionSelected = (e, { suggestion }) => {
    if (this.props.openSuggestionInNewTab) return;

    const eventId = _.get(suggestion, 'eventId', null);
    const path = _.isNil(eventId) ? '/' : `/events/${eventId}`;

    this.props.push(path);
  };

  shouldRenderSuggestions = value => {
    return value.trim().length > 2;
  };

  onSuggestionsFetchRequested = ({ value, reason }) => {
    // Up/Down
    if (reason === 'suggestions-revealed') {
      return;
    }

    if (reason === 'input-focused') {
      this.setState({
        showSuggestions: true,
      });

      return;
    }

    if (reason === 'escape-pressed') {
      this.input.blur();

      return;
    }

    this.loadSuggestions(value);
  };

  onSuggestionsClearRequested = () => {};

  getSuggestionValue = () => {};

  getInputContainerElement = () => this.inputContainer;

  getInputProps() {
    return {
      type: 'search',
      value: this.props.value || '',
      onChange: this.onInputChange,
      onFocus: this.onInputFocus,
      onBlur: this.onInputBlur,
      onKeyDown: this.onInputKeyDown,
    };
  }

  handleClear = () => {
    this.props.onClear();
    this.setState({
      showSuggestions: false,
    });
  };

  handleHide = () => {
    this.setState({
      showSuggestions: false,
    });
  };

  handleClickOutside = e => {
    if (
      (this.suggestionsContainer &&
        this.suggestionsContainer.contains(e.target)) ||
      (this.container && this.container.contains(e.target))
    ) {
      return;
    }

    this.handleHide();
  };

  loadSuggestions(value = '') {
    if (value.trim().length > 2) {
      const { filterString } = this.props;

      this.setState({
        isLoading: true,
      });

      this.props
        .loadSuggestions(value, { filter: filterString })
        .then(({ payload, error }) => {
          if (error) {
            this.setState({
              isLoading: false,
              suggestions: [],
            });
          } else {
            const slicedSuggestions =
              payload.length > 7 ? _.slice(payload, 0, 7) : payload;

            this.setState({
              isLoading: false,
              suggestions: slicedSuggestions,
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

  storeContainerRef = container => {
    this.container = container;
  };

  storeSuggestionsContainerRef = container => {
    this.suggestionsContainer = container;
  };

  renderSuggestionsContainer = ({ containerProps, children }) => {
    if (_.isNil(children) || this.props.value.trim().length < 3) return null;

    return (
      <Portal container={this.props.overlayContainer}>
        <div ref={this.storeSuggestionsContainerRef} {...containerProps}>
          {children}
        </div>
      </Portal>
    );
  };

  renderSuggestion = option => {
    const { openSuggestionInNewTab } = this.props;
    const title = _.get(option, 'title');
    const titleTranslation = _.first(_.values(title)) || '';
    const description = _.get(option, 'description');
    const descTranslation = _.first(_.values(description)) || '';

    const preparedTitle =
      titleTranslation.search(/[❶❷]/) === -1
        ? titleTranslation
        : titleTranslation.replace(/[❶❷]/g, '');

    const matchInDesc = descTranslation.search(/[❶❷]/) !== -1;

    let preparedDesc;
    let matchedWord;
    if (matchInDesc) {
      matchedWord = descTranslation.match(/❶(.*?)❷/);
      const clearedDesc = descTranslation.replace(/[❶❷]/g, '');
      preparedDesc = `${clearedDesc}...`;
    }

    const eventId = _.get(option, 'eventId', null);
    const href = _.isNil(eventId) ? '/' : `/events/${eventId}`;
    const Tag = openSuggestionInNewTab ? 'a' : 'div';
    const tagProps = openSuggestionInNewTab
      ? {
          href,
          target: '_blank',
        }
      : {};

    return (
      <Tag styleName="suggestionWrap" {...tagProps}>
        <span styleName="suggesion__title">{preparedTitle}</span>

        {matchInDesc && (
          <Highlighter
            searchWords={matchedWord}
            textToHighlight={preparedDesc}
            highlightTag="b"
          />
        )}
      </Tag>
    );
  };

  renderInputComponent = inputProps => {
    return (
      <SearchInput
        {...inputProps}
        name={this.props.name}
        onKeyUp={this.onInputKeyDown}
        onClear={this.handleClear}
        placeholderIntl={this.props.placeholderIntl}
        onBlur={this.props.onUpdate}
        embedded
      />
    );
  };

  render() {
    const inputProps = this.getInputProps();
    const suggestions = this.state.suggestions;

    return (
      <div ref={this.storeContainerRef} styleName="container">
        <Autosuggest
          id={this.id}
          ref={this.storeInputRef}
          suggestions={suggestions}
          onSuggestionsFetchRequested={this.onSuggestionsFetchRequested}
          onSuggestionsClearRequested={this.onSuggestionsClearRequested}
          getSuggestionValue={this.getSuggestionValue}
          renderSuggestion={this.renderSuggestion}
          inputProps={inputProps}
          renderSuggestionsContainer={this.renderSuggestionsContainer}
          renderInputComponent={this.renderInputComponent}
          onSuggestionSelected={this.onSuggestionSelected}
          shouldRenderSuggestions={this.shouldRenderSuggestions}
          alwaysRenderSuggestions={this.state.showSuggestions}
          focusInputOnSuggestionClick={false}
          theme={styles}
        />
      </div>
    );
  }
}

SearchAutosuggest.propTypes = propTypes;
SearchAutosuggest.defaultProps = defaultProps;

function mapDispatchToProps(dispatch) {
  return {
    loadSuggestions: (...args) =>
      dispatch(eventActions.searchAutosuggest(...args)),
    push: link => dispatch(routerActions.push(link)),
  };
}

export default connect(null, mapDispatchToProps)(
  onClickOutside(SearchAutosuggest),
);
