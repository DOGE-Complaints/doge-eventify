import thunk from 'redux-thunk';
import { apiMiddleware } from 'redux-api-middleware';

import { authMiddleware } from 'services/api/auth';

export default function makeMiddlewares() {
  return [thunk, apiMiddleware, authMiddleware];
}
