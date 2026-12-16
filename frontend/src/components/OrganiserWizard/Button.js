import React from 'react';
import PropTypes from 'prop-types';
import { connect } from 'react-redux';
import _ from 'lodash';

import { actions as modalActions } from 'containers/ModalProvider';
import {
  makeSelectIsAuthenticated,
  makeSelectUserOrganisers,
} from 'services/api/selectors';
import { routerActions } from 'core/router';
import { closeMobileSidebar } from 'containers/MobileSidebar/actions';

const propTypes = {
  modalComponent: PropTypes.func.isRequired,
  showModal: PropTypes.func.isRequired,
  push: PropTypes.func.isRequired,
  children: PropTypes.node.isRequired,

  component: PropTypes.oneOfType([PropTypes.string, PropTypes.func]),
  isAddEventButton: PropTypes.bool,
  isAuthenticated: PropTypes.bool,
  userOrganisers: PropTypes.array,
  onClick: PropTypes.func,
  className: PropTypes.string,
  style: PropTypes.object,
};

const defaultProps = {
  component: 'button',
  isAddEventButton: false,
  isAuthenticated: false,
  userOrganisers: [],
  onClick: null,
  className: null,
  style: null,
};

function CreateProfileButton(props) {
  const {
    modalComponent,
    showModal,
    children,
    className,
    style,
    component: Component,
    isAuthenticated,
    userOrganisers,
    push,
    isAddEventButton,
    onClick,
    ...restProps
  } = props;

  const handleButtonClick = () => {
    if (_.isFunction(onClick)) onClick();
    if (isAddEventButton && isAuthenticated && userOrganisers.length === 1) {
      push(`/add-event?organiser=${userOrganisers[0].id}`);
    } else {
      showModal(modalComponent);
    }
  };

  const componentProps = {
    ...restProps,
    children,
    className,
    style,
    onClick: () => handleButtonClick(),
  };

  return <Component {...componentProps} />;
}

CreateProfileButton.propTypes = propTypes;
CreateProfileButton.defaultProps = defaultProps;

function mapStateToProps(state) {
  return {
    isAuthenticated: makeSelectIsAuthenticated()(state),
    userOrganisers: makeSelectUserOrganisers()(state),
  };
}

function mapDispatchToProps(dispatch) {
  return {
    push: link => dispatch(routerActions.push(link)),
    showModal: component => {
      dispatch(closeMobileSidebar());

      return dispatch(
        modalActions.showModal({
          component,
        }),
      );
    },
  };
}

export default connect(mapStateToProps, mapDispatchToProps)(
  CreateProfileButton,
);
