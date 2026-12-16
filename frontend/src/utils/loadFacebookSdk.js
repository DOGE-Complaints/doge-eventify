export default (language = 'en_US') => {
  const s = 'script';
  const id = 'facebook-jssdk';
  const element = document.getElementsByTagName(s)[0];
  const fjs = element;
  let js = element;
  if (document.getElementById(id)) {
    return;
  }
  js = document.createElement(s);
  js.id = id;
  js.src = `//connect.facebook.net/${language}/all.js`;
  fjs.parentNode.insertBefore(js, fjs);
};
