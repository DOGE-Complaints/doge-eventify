export default obj => {
  let str = '';
  Object.keys(obj).forEach(key => {
    const value = obj[key];
    if (str !== '') {
      str += '&';
    }
    str += `${key}=${encodeURIComponent(value)}`;
  });
  return str;
};
