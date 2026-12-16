import urljoin from 'url-join';

function trimSlashes(str) {
  return str.replace(/^\/|\/$/g, '');
}

export default function urlJoin(...args) {
  return trimSlashes(urljoin(...args));
}
