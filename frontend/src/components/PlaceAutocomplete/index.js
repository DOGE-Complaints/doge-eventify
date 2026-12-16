/**
 * PlaceAutocomplete
 */

import React from 'react';
import PropTypes from 'prop-types';
import { injectIntl, intlShape } from 'react-intl';
import { compose } from 'recompose';
import { connect } from 'react-redux';
import Autosuggest from 'react-autosuggest';
import Highlighter from 'react-highlight-words';
import _ from 'lodash';
import R from 'ramda';
import shortId from 'shortid';
import axios from 'axios';
import cx from 'classnames';

import EvtConfig from 'core/evt-config';
import Spinner from 'core/components/Spinner';
import { organiserActions } from 'services/api/actions';
import { makeSelectActiveOrganiserId } from 'services/api/selectors';
import { withTranslate } from 'containers/Translate';
import { messageShape } from 'core/evt-prop-types';
import { actionsMessages, phrases } from 'commonMessages';
import withGoogleMapsApi from 'components/withGoogleMapsApi';
import Icon from 'components/Icon';
import styles from './styles.scss';

/**
 * Input selection utils
 */
function updateInputSelection(input, start, end) {
  input.setSelectionRange(start, end);
}

function updateInputNode(input, value) {
  input.value = value; // eslint-disable-line no-param-reassign
}

function setSelection(input, text, matchingText) {
  if (text === null) {
    updateInputNode(input, null);
  } else {
    updateInputNode(input, matchingText);
    if (text.length !== matchingText.length) {
      updateInputSelection(input, text.length, matchingText.length);
    }
  }
}

/**
 * Load suggestion
 */
function loadSuggestionsFromApi(text) {
  return axios
    .get(`${EvtConfig.stage.apiRootUrl}/places/suggest/${text}`)
    .then(resp => Promise.resolve(resp.data))
    .catch(() => Promise.resolve([]));
}

function loadSuggestionsFromGoogle(service, text) {
  return new Promise(resolve => {
    if (!service || !text) {
      resolve([]);
      return;
    }

    service.getPlacePredictions(
      { input: text, types: [] },
      (predictions, status) => {
        if (status === 'OK') {
          resolve(
            predictions.map(p => ({
              googlePlaceId: p.place_id,
              address: p.description,
            })),
          );
        } else {
          resolve([]);
        }
      },
    );
  });
}

const isGoogleSuggestion = R.has('googlePlaceId');

const propTypes = {
  intl: intlShape.isRequired,
  translate: PropTypes.func.isRequired,
  onSelect: PropTypes.func.isRequired,
  loadOrganiserLocations: PropTypes.func.isRequired,

  onFocus: PropTypes.func,
  onBlur: PropTypes.func,
  placeholderIntl: messageShape,
  noResultsIntl: messageShape,
  googleAutocomplete: PropTypes.object,
  disabled: PropTypes.bool,
  activeOrganiserId: PropTypes.number,
};

const defaultProps = {
  onFocus: _.noop,
  onBlur: _.noop,
  placeholderIntl: actionsMessages.typeToSearch,
  noResultsIntl: phrases.noResultsFound,
  googleGeocoder: null,
  googleAutocomplete: null,
  disabled: false,
  activeOrganiserId: null,
};

class PlaceAutocomplete extends React.PureComponent {
  constructor(props) {
    super(props);

    this.id = shortId.generate();

    this.state = {
      value: '',
      suggestions: [],
      organiserLocations: [],
      isLoading: false,
      showNoResultsMessage: false,
    };

    // TODO: cache suggestions
    // this.cache = {
    //   [this.state.value]: this.state.suggestions,
    // };

    this.debouncedLoadSuggestions = _.debounce(this.loadSuggestions, 300);
  }

  componentDidMount() {
    const { activeOrganiserId, loadOrganiserLocations } = this.props;

    loadOrganiserLocations(activeOrganiserId).then(({ payload, error }) => {
      const organiserLocations = error ? [] : payload.rawResponse;

      this.setState({
        organiserLocations,
      });
    });
  }

  onInputChange = (e, { newValue, method }) => {
    if (/^up|down$/.test(method)) return;

    if (_.isEmpty(newValue)) {
      this.setState(prevState => ({
        suggestions: prevState.organiserLocations,
        value: newValue,
        showNoResultsMessage: false,
      }));
    } else {
      this.setState({
        value: newValue,
        showNoResultsMessage: false,
      });
    }
  };

  onInputKeyDown = e => {
    if (e.key === 'Enter') {
      e.preventDefault();
    }
  };

  onInputFocus = e => {
    const { value } = this.state;

    if (value) {
      updateInputSelection(this.input, 0, value.length);
    }

    this.props.onFocus(e);
  };

  onInputBlur = e => this.props.onBlur(e);

  onInputClear = e => {
    e.preventDefault();

    this.input.focus();
    this.resetState();
  };

  onSuggestionSelected = (e, { suggestion }) => {
    const value = this.getSuggestionValue(suggestion);

    this.setState({
      value: this.getSuggestionValue(suggestion),
      suggestions: [],
    });

    updateInputSelection(this.input, value.length, value.length);

    this.props.onSelect(suggestion);
  };

  onSuggestionHighlighted = ({ suggestion }) => {
    if (suggestion) {
      const value = this.getSuggestionValue(suggestion);
      setSelection(this.input, this.state.value, value);
    }
  };

  onSuggestionsFetchRequested = ({ value, reason }) => {
    if (reason === 'suggestion-selected') {
      this.setState({
        value,
        isLoading: false,
        suggestions: [],
      });

      return;
    } else if (reason === 'input-focused') return;

    this.loadSuggestions(value);
  };

  onSuggestionsClearRequested = () => {
    this.setState({
      suggestions: [],
      isLoading: false,
      showNoResultsMessage: false,
    });
  };

  getSuggestionValue = suggestion => {
    const { translate } = this.props;

    if (isGoogleSuggestion(suggestion)) return suggestion.address;

    if (_.has(suggestion, 'addressId'))
      return _.isNull(suggestion.place)
        ? suggestion.address.address
        : `${translate(suggestion.place.title)}, ${suggestion.address.address}`;

    return translate(suggestion.title);
  };

  getInputProps() {
    const { intl: { formatMessage }, placeholderIntl, disabled } = this.props;

    return {
      type: 'search',
      value: this.state.value,
      onChange: this.onInputChange,
      onFocus: this.onInputFocus,
      onBlur: this.onInputBlur,
      onKeyDown: this.onInputKeyDown,
      placeholder: formatMessage(placeholderIntl),
      disabled,
    };
  }

  loadSuggestions = value => {
    if (!value || value.length === 0) return Promise.resolve([]);

    this.setState({
      isLoading: true,
    });
    return Promise.all([
      loadSuggestionsFromApi(value),
      loadSuggestionsFromGoogle(this.props.googleAutocomplete, value),
    ]).then(suggestionsArr => {
      const suggestions = [...suggestionsArr[0], ...suggestionsArr[1]];

      this.setState({
        suggestions,
        isLoading: false,
        showNoResultsMessage: suggestions.length === 0,
      });
    });

    // const cacheKey = value.trim().toLowerCase();
    //
    // if (false && this.cache[cacheKey]) {
    //   this.setState({
    //     suggestions: this.cache[cacheKey],
    //   });
    // } else {
    //   // this.setState({
    //   //   isLoading: true
    //   // });
    //   // If input empty show all options
    //   if (!R.is(String, value)) return [];
    //
    //   const escapedValue = escapeRegexCharacters(value.trim().toLowerCase());
    //
    //   if (escapedValue === '') return [];
    //
    //   // send 2 requests
    // }
  };

  handleInputCLick = () => {
    this.setState(prevState => ({
      suggestions: prevState.organiserLocations,
    }));
  };

  resetState = () => {
    this.setState({
      value: '',
      suggestions: [],
      isLoading: false,
      showNoResultsMessage: false,
    });
  };

  storeInputRef = autosuggest => {
    if (autosuggest !== null) {
      this.input = autosuggest.input;
    }
  };

  shouldRenderSuggestions = () => {};

  renderNoResultsMessage() {
    const { showNoResultsMessage } = this.state;
    const { noResultsIntl, intl: { formatMessage } } = this.props;
    const className = cx(styles.suggestionsContainer, {
      [styles.suggestionsContainerOpen]: showNoResultsMessage,
    });

    return (
      <div className={className}>
        <div styleName="noResultsMessage">{formatMessage(noResultsIntl)}</div>
      </div>
    );
  }

  renderSuggestionsContainer = ({ containerProps, children }) => {
    const { showNoResultsMessage } = this.state;

    return (
      <div {...containerProps}>
        {showNoResultsMessage ? this.renderNoResultsMessage() : children}
      </div>
    );
  };

  renderSuggestion = (option, { query }) => {
    const translation = this.getSuggestionValue(option);

    return <Highlighter searchWords={[query]} textToHighlight={translation} />;
  };

  renderInputIcon = () => {
    const { value, isLoading } = this.state;
    const valueNotEmpty = value && value.length > 0;

    const searchClassName = cx(styles.inputIcon, styles.inputButton, {
      [styles.inputIconShow]: !isLoading && !valueNotEmpty,
    });

    const crossClassName = cx(styles.inputIcon, styles.inputButton, {
      [styles.inputIconShow]: !isLoading && valueNotEmpty,
    });

    const loaderClassName = cx(styles.inputIcon, {
      [styles.inputIconShow]: isLoading,
    });

    return (
      <div styleName="inputIconContainer">
        <Icon
          name="search"
          color="inherit"
          fontSize="16px"
          containerClassName={searchClassName}
          onClick={this.loadSuggestions}
          button
        />

        <Icon
          name="cross-bold"
          color="inherit"
          fontSize="16px"
          containerClassName={crossClassName}
          onClick={this.onInputClear}
          button
        />

        <div className={loaderClassName}>
          <div className={styles.inputLoader}>
            <Spinner theme="basic" />
          </div>
        </div>
      </div>
    );
  };

  renderInputComponent = inputProps => (
    <div
      styleName="inputContainer"
      ref={this.storeInputContainerRef}
      onClick={this.handleInputCLick}
    >
      <input {...inputProps} />

      {this.renderInputIcon()}
    </div>
  );

  render() {
    const inputProps = this.getInputProps();

    return (
      <div styleName="container">
        <Autosuggest
          id={this.id}
          ref={this.storeInputRef}
          suggestions={this.state.suggestions}
          getSuggestionValue={this.getSuggestionValue}
          onSuggestionsFetchRequested={this.onSuggestionsFetchRequested}
          onSuggestionsClearRequested={this.onSuggestionsClearRequested}
          onSuggestionHighlighted={this.onSuggestionHighlighted}
          onSuggestionSelected={this.onSuggestionSelected}
          shouldRenderSuggestions={this.shouldRenderSuggestions}
          renderInputComponent={this.renderInputComponent}
          renderSuggestionsContainer={this.renderSuggestionsContainer}
          renderSuggestion={this.renderSuggestion}
          alwaysRenderSuggestions={true}
          inputProps={inputProps}
          highlightFirstSuggestion={false}
          theme={styles}
        />

        {this.renderNoResultsMessage()}
      </div>
    );
  }
}

PlaceAutocomplete.propTypes = propTypes;
PlaceAutocomplete.defaultProps = defaultProps;

function mapStateToProps(state) {
  return {
    activeOrganiserId: makeSelectActiveOrganiserId()(state),
  };
}

const mapDispatchToProps = dispatch => ({
  loadOrganiserLocations(organiserId) {
    return dispatch(organiserActions.loadOrganiserLocations(organiserId));
  },
});

export default compose(
  injectIntl,
  connect(mapStateToProps, mapDispatchToProps),
  withTranslate,
  withGoogleMapsApi,
)(PlaceAutocomplete);
