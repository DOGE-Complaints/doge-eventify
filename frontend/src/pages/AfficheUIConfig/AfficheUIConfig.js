/**
 * AfficheUIConfigPage
 */

import React from 'react';

import { Grid } from 'components/Grid';
import AfficheUIConfigForm from 'containers/AfficheUIConfigForm';

class AfficheUIConfigPage extends React.PureComponent {
  render() {
    return (
      <Grid maxWidth={1080} wide>
        <AfficheUIConfigForm afficheId={this.props.afficheId} />
      </Grid>
    );
  }
}

export default AfficheUIConfigPage;
