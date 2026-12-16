/**
 *
 * OrganiserAliasChecker
 */

import PropTypes from 'prop-types';

import React from 'react';
import { connect } from 'react-redux';
import _ from 'lodash';

import UrlAvailabilityChecker, {
  STATUS,
} from 'components/UrlAvailabilityChecker';
import { organiserAliasCheck } from 'services/api/actions';
import { slug } from 'utils/validator';
import messages from './messages';

const propTypes = {
  onCheck: PropTypes.func.isRequired,

  onStatusChange: PropTypes.func,
  value: PropTypes.string,
  aliasSaved: PropTypes.bool,
  published: PropTypes.bool,
};

const defaultProps = {
  onStatusChange: _.noop,
  value: '',
  aliasSaved: false,
  published: false,
};

class OrganiserAliasChecker extends React.PureComponent {
  constructor(props) {
    super(props);

    const { published, aliasSaved } = this.props;
    let status = STATUS.NORMAL;
    if (published && aliasSaved) {
      status = STATUS.ATTACHED;
    } else if (aliasSaved) {
      status = STATUS.SAVED;
    }
    this.state = {
      status,
    };
  }

  UNSAFE_componentWillUpdate(nextProps) {
    const doChangeStatus = _.some([
      nextProps.published !== this.props.published,
      nextProps.aliasSaved !== this.props.aliasSaved,
      nextProps.value !== this.props.value,
    ]);

    if (doChangeStatus) {
      let newStatus = STATUS.NORMAL;
      if (nextProps.published && nextProps.aliasSaved) {
        newStatus = STATUS.ATTACHED;
      } else if (nextProps.aliasSaved) {
        newStatus = STATUS.SAVED;
      } else if (slug(nextProps.value)) {
        newStatus = STATUS.INVALID;
      }

      this.changeStatus(newStatus);
    }
  }

  handleCheck = value => {
    if (this.state.status === STATUS.INVALID) {
      return;
    }

    this.props.onCheck(value).then(resp => {
      const available = _.get(resp, ['payload', 'available'], false);
      this.changeStatus(available ? STATUS.VALID : STATUS.INVALID);
    });

    this.changeStatus(STATUS.PENDING);
  };

  changeStatus = status => {
    const { onStatusChange } = this.props;

    this.setState({
      status,
    });
    onStatusChange(status);
  };

  render() {
    const { status } = this.state;
    const descriptionMsg =
      status === STATUS.SAVED ? messages.savedWithoutProfileStatusDesc : null;
    return (
      <UrlAvailabilityChecker
        {...this.props}
        status={status}
        onCheck={this.handleCheck}
        descriptionMsg={descriptionMsg}
      />
    );
  }
}

OrganiserAliasChecker.propTypes = propTypes;
OrganiserAliasChecker.defaultProps = defaultProps;

function mapDispatchToProps(dispatch) {
  return {
    onCheck(alias) {
      return dispatch(organiserAliasCheck(alias));
    },
  };
}

export default connect(null, mapDispatchToProps)(OrganiserAliasChecker);
