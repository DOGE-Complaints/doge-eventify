export default value => {
  const charArr = value.split('');
  const result = [/[0-2]/, /[0-9]/, ':', /[0-5]/, /[0-9]/];
  if (charArr.length > 1 && /2/.test(charArr[0])) {
    result[1] = /[0-3]/;
  }
  return result;
};
