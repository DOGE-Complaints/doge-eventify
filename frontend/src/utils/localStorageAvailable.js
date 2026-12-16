import _memoize from 'lodash/memoize';

const testStr = '__local__storage__test__';

function test() {
  try {
    localStorage.setItem(testStr, testStr);
    localStorage.removeItem(testStr);
    return true;
  } catch (e) {
    return false;
  }
}

export default _memoize(test);
