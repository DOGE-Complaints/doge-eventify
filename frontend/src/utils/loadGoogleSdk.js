export default cb => {
  const s = 'script';
  const id = 'google-login';
  const element = document.getElementsByTagName(s)[0];
  const fjs = element;
  let js = element;
  js = document.createElement(s);
  js.id = id;
  js.src = '//apis.google.com/js/client:platform.js';
  fjs.parentNode.insertBefore(js, fjs);
  js.onload = cb;
};
