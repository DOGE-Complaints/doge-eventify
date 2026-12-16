/**
 *
 * CreateProfileRedirect
 */

import PropTypes from 'prop-types';

import React from 'react';
import { connect } from 'react-redux';
import { createStructuredSelector, createSelector } from 'reselect';
import _ from 'lodash';
import qs from 'query-string';

import { actions as modalAction } from 'containers/ModalProvider';
import { CreateProfileModal } from 'components/OrganiserWizard';
import Redirect from 'containers/Redirect';

const propTypes = {
  showCreateProfileModal: PropTypes.func.isRequired,

  afficheId: PropTypes.number,
};
const defaultProps = {
  afficheId: null,
};

export class CreateProfileRedirect extends React.PureComponent {
  componentDidMount() {
    const { afficheId } = this.props;

    _.delay(() => {
      this.props.showCreateProfileModal(afficheId);
    }, 400);
  }

  render() {
    return <Redirect to="/events" replace />;
  }
}

CreateProfileRedirect.propTypes = propTypes;
CreateProfileRedirect.defaultProps = defaultProps;

const locationSelector = (state, props) => _.get(props, 'location', {});

const afficheIdSelector = createSelector(locationSelector, location => {
  const locationSearch = _.get(location, 'search', '');
  const query = qs.parse(locationSearch);
  const rawAfficheId = _.get(query, 'affiche', null);
  const afficheId = rawAfficheId
    ? parseInt(rawAfficheId.replace('-', ''), 10)
    : null;

  return afficheId;
});

const mapStateToProps = createStructuredSelector({
  afficheId: afficheIdSelector,
});

function mapDispatchToProps(dispatch) {
  return {
    showCreateProfileModal: afficheId =>
      dispatch(
        modalAction.showModal({
          component: CreateProfileModal,
          afficheId,
        }),
      ),
  };
}

export default connect(mapStateToProps, mapDispatchToProps)(
  CreateProfileRedirect,
);
