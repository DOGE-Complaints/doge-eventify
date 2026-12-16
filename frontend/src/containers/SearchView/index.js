import React from 'react';
import searchProvider from './searchProvider';
import searchViewReducer from './reducer';

export { searchViewReducer };

export default searchProvider({
  instance: 'events',
});
