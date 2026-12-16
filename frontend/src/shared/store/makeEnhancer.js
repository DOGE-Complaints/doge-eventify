import { applyMiddleware, compose } from 'redux';
import { devToolsEnhancer } from 'redux-devtools-extension/logOnlyInProduction';
import { unstable_batchedUpdates as batchedUpdates } from 'react-dom';
import { batchedSubscribe } from 'redux-batched-subscribe';

import { storeEnhancer as routerStoreEnhancer } from 'core/router';
import { createResponsiveStoreEnhancer } from 'core/responsive';
import makeMiddlewares from './makeMiddlewares';

export default function makeEnhancer(ctx) {
  let enhancers = [applyMiddleware(...makeMiddlewares(ctx))];

  if (!ctx.isServer && process.browser) {
    enhancers = [
      ...enhancers,
      createResponsiveStoreEnhancer({
        calculateInitialState: true,
      }),
      routerStoreEnhancer(ctx),
      devToolsEnhancer({ maxAge: 70 }),
      batchedSubscribe(batchedUpdates),
    ];
  }

  return compose(...enhancers);
}
