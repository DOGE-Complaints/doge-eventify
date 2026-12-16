import React from 'react';
import { FormattedMessage } from 'react-intl';

import { Grid } from 'components/Grid';
import { Tabs, TabList, Tab, TabPanel } from 'components/Tabs';
import { words } from 'commonMessages';
import AdminPlacesView from './Places';
import AdminAddressesView from './Addresses';

function PlacesAndAddressesView() {
  return (
    <Grid maxWidth={1416}>
      <Tabs defaultIndex={0}>
        <TabList>
          <Tab>
            <FormattedMessage {...words.places} />
          </Tab>
          <Tab>
            <FormattedMessage {...words.addresses} />
          </Tab>
        </TabList>

        <TabPanel>
          <AdminPlacesView />
        </TabPanel>
        <TabPanel>
          <AdminAddressesView />
        </TabPanel>
      </Tabs>
    </Grid>
  );
}

export default PlacesAndAddressesView;
