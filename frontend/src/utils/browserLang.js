// import R from 'ramda';
//
// import canUseDom from 'utils/canUseDom';
//
// const sourceProps = ['language', 'languages', 'userLanguage'];
// const getDefaultResult = R.always(['en']);
// const getLocalesFromSource = R.compose(
//   R.ifElse(R.isEmpty, getDefaultResult, R.identity),
//   R.uniq,
//   R.map(R.compose(R.head, R.split('-'))),
//   R.filter(R.is(String)),
//   R.flatten,
//   R.props(sourceProps),
// );
//
// export default R.partial(
//   R.ifElse(R.isNil, getDefaultResult, getLocalesFromSource),
//   R.ifElse(canUseDom, R.always(navigator), R.always(null)),
// );

// TODO: make universal

export default () => {
  return ['en'];
};
