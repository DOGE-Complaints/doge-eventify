import withRedux from 'next-redux-wrapper';
import makeStore from 'shared/store';

export default component => withRedux(makeStore)(component);
