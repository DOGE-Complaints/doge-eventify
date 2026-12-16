import React from 'react';
import PropTypes from 'prop-types';
import _ from 'lodash';

import NotFoundPage from 'containers/NotFoundPage';

class Error extends React.Component {
  static getInitialProps({ res, err }) {
    const statusCode = res ? res.statusCode : err ? err.statusCode : null;
    return { statusCode };
  }

  render() {
    const { statusCode } = this.props;
    const isNotFound = _.parseInt(statusCode) === 404;

    if (isNotFound) return <NotFoundPage />;

    return (
      <p>
        {statusCode
          ? `An error ${statusCode} occurred on server`
          : 'An error occurred on client'}
      </p>
    );
  }
}

Error.propTypes = {
  statusCode: PropTypes.number,
};
Error.defaultProps = {
  statusCode: null,
};

export default Error;
