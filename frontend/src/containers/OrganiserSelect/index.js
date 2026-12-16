/**
 *
 * OrganiserSelect
 */

import PropTypes from 'prop-types';

import React from 'react';
import { connect } from 'react-redux';
import { FormattedMessage } from 'react-intl';
import { createSelector, createStructuredSelector } from 'reselect';
import _ from 'lodash';

import Translate from 'containers/Translate';
import { loadUserOrganisers } from 'services/api/actions';
import {
  makeSelectUserOrganisers,
  makeSelectActiveOrganiserId,
} from 'services/api/selectors';
import { actions as modalActions } from 'containers/ModalProvider';
import { CreateEventModal } from 'components/OrganiserWizard';
import messages from './messages';
import './styles.scss';

const propTypes = {
  loadOrganisers: PropTypes.func.isRequired,
  showCreateEventDialog: PropTypes.func.isRequired,

  activeOrganiser: PropTypes.object,
  disabled: PropTypes.bool,
  organiser: PropTypes.object,
};

const defaultProps = {
  disabled: false,
  activeOrganiser: {},
  organiser: {},
};

export class OrganiserSelect extends React.PureComponent {
  UNSAFE_componentWillMount() {
    this.props.loadOrganisers();
  }

  render() {
    const { disabled, organiser, activeOrganiser } = this.props;
    const org = _.isEmpty(organiser) ? activeOrganiser : organiser;
    const buttonMsg = _.isEmpty(activeOrganiser)
      ? messages.chooseYourOrganiserProfile
      : messages.useDifferentProfile;

    return (
      <div styleName="container">
        <div styleName="organiser-title">
          <Translate value={org.title} />
        </div>
        {disabled || (
          <button
            onClick={this.props.showCreateEventDialog}
            type="button"
            styleName="button"
          >
            <FormattedMessage {...buttonMsg} />
          </button>
        )}
      </div>
    );
  }
}

OrganiserSelect.propTypes = propTypes;
OrganiserSelect.defaultProps = defaultProps;

const selectActiveOrganiserSelector = createSelector(
  makeSelectUserOrganisers(),
  makeSelectActiveOrganiserId(),
  (organisers, activeOrganiserId) =>
    _.find(organisers, ['id', activeOrganiserId]),
);

const mapStateToProps = createStructuredSelector({
  activeOrganiser: selectActiveOrganiserSelector,
});

function mapDispatchToProps(dispatch) {
  return {
    loadOrganisers: () => dispatch(loadUserOrganisers()),
    showCreateEventDialog: () =>
      dispatch(
        modalActions.showModal({
          component: CreateEventModal,
        }),
      ),
  };
}

export default connect(mapStateToProps, mapDispatchToProps)(OrganiserSelect);
