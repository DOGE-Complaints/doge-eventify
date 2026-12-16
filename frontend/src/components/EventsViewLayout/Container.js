/**
 * Container
 */

import PropTypes from 'prop-types';

import React from 'react';

import { Grid } from 'components/Grid';
import './styles.scss';

const propTypes = {
  children: PropTypes.node.isRequired,
};

function Container({ children }) {
  return (
    <Grid maxWidth={1364}>
      <div styleName="container">{children}</div>
    </Grid>
  );
}

Container.propTypes = propTypes;

export default Container;
