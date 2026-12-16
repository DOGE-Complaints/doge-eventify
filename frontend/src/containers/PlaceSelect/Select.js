/**
 *
 * PlaceSelect
 */

import PropTypes from 'prop-types';

import React from 'react';
import { connect } from 'react-redux';
import { createSelector } from 'reselect';
import { placeActions } from 'services/api/actions';
import Immutable from 'seamless-immutable';
import { getFormValues } from 'redux-form';
import _ from 'lodash';

import { makeSelectPlaces } from 'services/api/selectors';
import { makeSelectLocale } from 'services/intl';
import Select from 'components/Select';

const propTypes = {
  loadPlaces: PropTypes.func.isRequired,
  loadPlacesBySquare: PropTypes.func.isRequired,

  className: PropTypes.string,
  searchIcon: PropTypes.bool,
  clearable: PropTypes.bool,
  mapBounds: PropTypes.object,
};

const defaultProps = {
  className: '',
  searchIcon: true,
  clearable: true,
  mapBounds: {},
};

export class PlaceSelect extends React.PureComponent {
  constructor(props) {
    super(props);

    this.state = {
      optionsByMap: [],
    };
  }

  componentDidMount() {
    if (!this.props.places || !this.props.places.length)
      this.props.loadPlaces();
  }

  UNSAFE_componentWillReceiveProps(nextProps) {
    const { mapBounds, loadPlacesBySquare } = this.props;

    if (!_.isEmpty(nextProps.mapBounds) && mapBounds != nextProps.mapBounds)
      loadPlacesBySquare(nextProps.mapBounds).then(({ payload }) => {
        const places = _.get(payload, 'rawResponse', []);
        const optionsByMap = _.flatMap(places, place => place.id);

        this.setState({
          optionsByMap,
        });
      });
  }

  render() {
    const { options } = this.props;
    const { optionsByMap } = this.state;
    const selectOptions = _.map(optionsByMap, optionByMap =>
      _.find(options, option => option.value === optionByMap),
    );
    const selectProps = {
      ...this.props,
      options: selectOptions,
    };

    return <Select {...selectProps} />;
  }
}

PlaceSelect.propTypes = propTypes;
PlaceSelect.defaultProps = defaultProps;

const optionsSelector = createSelector(
  makeSelectPlaces(),
  makeSelectLocale(),
  (places, locale) =>
    Object.keys(places).map(key => {
      const place = Immutable.from(places[key]);
      const title = place.title;
      const translateLang = _.has(title, locale)
        ? locale
        : Object.keys(title)[0];
      return {
        value: place.id,
        label: title[translateLang],
      };
    }),
);

const mapBoundsSelector = createSelector(getFormValues('filter'), formValues =>
  _.get(formValues, 'mapBounds', null),
);

function mapStateToProps(state) {
  return {
    places: makeSelectPlaces()(state),
    options: optionsSelector(state),
    mapBounds: mapBoundsSelector(state),
  };
}

function mapDispatchToProps(dispatch) {
  return {
    loadPlaces: () => dispatch(placeActions.load()),
    loadPlacesBySquare: bounds =>
      dispatch(placeActions.loadByMapSquare(bounds)),
  };
}

export default connect(mapStateToProps, mapDispatchToProps)(PlaceSelect);
