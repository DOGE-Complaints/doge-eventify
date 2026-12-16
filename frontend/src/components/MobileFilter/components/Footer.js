/**
 * MobileFilterFooter
 */

import React from 'react';
import PropTypes from 'prop-types';
import { FormattedMessage } from 'react-intl';
import { initialize, getFormValues } from 'redux-form';
import { connect } from 'react-redux';
import cx from 'classnames';
import { createSelector, createStructuredSelector } from 'reselect';

import { messageShape } from 'core/evt-prop-types';
import Button from 'components/Button';
import Link from 'containers/Link';
import * as eventsViewActions from 'containers/EventsView/actions';
import filterQueryEncoder from 'containers/EventsView/filterQueryEncoder';
import inIframe from 'utils/inIframe';
import EventsCountChecker from './EventsCountChecker';
import '../styles.scss';
import _ from 'lodash';

const propTypes = {
  titleMsg: messageShape.isRequired,
  onClick: PropTypes.func.isRequired,
  screen: PropTypes.string.isRequired,
  dispatch: PropTypes.func.isRequired,

  formValues: PropTypes.object,
  affiche: PropTypes.object,
  filterQueryString: PropTypes.string,
};

const defaultProps = {
  formValues: {},
  affiche: PropTypes.null,
  filterQueryString: '',
};

class MobileFilterFooter extends React.PureComponent {
  constructor(props) {
    super(props);

    this.state = {
      inIframe: false,
    };
  }

  componentDidMount() {
    this.setState({
      inIframe: inIframe(),
    });
  }

  handleButtonClick = e => {
    e.preventDefault();

    const { onClick, screen, dispatch, formValues, affiche } = this.props;

    dispatch(initialize('filter', formValues, true));

    if (screen === 'MainScreen' && affiche) {
      dispatch(
        eventsViewActions.loadInstances({
          filterDemoProfiles: false,
          fixedFilterValues: this.getFixedFilterValues(),
          ignoreStatus: true,
        }),
      );
    }

    onClick();
  };

  getFixedFilterValues() {
    const { affiche } = this.props;

    let fixedFilterValues = {};
    if (affiche) {
      const organisersIds = _.get(affiche, 'organisersIds', []);
      const placesIds = _.get(affiche, 'placesIds', []);

      if (!_.isEmpty(organisersIds)) {
        fixedFilterValues.organiserId = organisersIds;
      }

      if (!_.isEmpty(placesIds)) {
        fixedFilterValues.placeId = placesIds;
      }
    }

    return fixedFilterValues;
  }

  render() {
    const { screen, titleMsg, affiche, filterQueryString } = this.props;
    const isMainScreen = screen === 'MainScreen';
    const renderAsLink = isMainScreen && !affiche;

    const ButtonComponent = renderAsLink ? Link : Button;
    const props = renderAsLink
      ? {
          to: 'events',
          params: {
            filter: filterQueryString,
          },
          buttonStyle: 'success',
        }
      : {
          type: 'success',
          onClick: this.handleButtonClick,
        };

    const styleName = cx('footer', {
      'footer--after-content': this.state.inIframe,
    });

    return (
      <footer styleName={styleName}>
        <ButtonComponent styleName="footer__btn" {...props}>
          <FormattedMessage {...titleMsg} />
          <EventsCountChecker affiche={affiche} />
        </ButtonComponent>
      </footer>
    );
  }
}

MobileFilterFooter.propTypes = propTypes;
MobileFilterFooter.defaultProps = defaultProps;

const formValuesSelector = getFormValues('filter');
const filterQueryStringSelector = createSelector(
  formValuesSelector,
  formValues => filterQueryEncoder.stringify(formValues),
);

export default connect(
  createStructuredSelector({
    formValues: formValuesSelector,
    filterQueryString: filterQueryStringSelector,
  }),
  dispatch => ({ dispatch }),
)(MobileFilterFooter);
