import React from 'react';

import TagsAdminView from 'containers/TagsAdminView';
import { Grid } from 'components/Grid';

const propTypes = {};
const defaultProps = {};

class OrganisersView extends React.PureComponent {
  render() {
    return (
      <Grid maxWidth={1416}>
        <TagsAdminView />
      </Grid>
    );
  }
}

OrganisersView.propTypes = propTypes;
OrganisersView.defaultProps = defaultProps;

export default OrganisersView;
