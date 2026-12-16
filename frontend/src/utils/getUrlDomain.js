import { isNil } from 'lodash';

function getHostName(url) {
  const match = url.match(/:\/\/(www[0-9]?\.)?(.[^/:]+)/i);
  if (
    !isNil(match) &&
    match.length > 2 &&
    typeof match[2] === 'string' &&
    match[2].length > 0
  ) {
    return match[2];
  }
  return null;
}

export default function getDomain(url) {
  const hostName = getHostName(url);
  let domain = hostName;

  if (!isNil(hostName)) {
    const parts = hostName.split('.').reverse();

    if (!isNil(parts) && parts.length > 1) {
      domain = `${parts[1]}.${parts[0]}`;

      if (hostName.toLowerCase().indexOf('.co.uk') !== -1 && parts.length > 2) {
        domain = `${parts[2]}.${domain}`;
      }
    }
  }

  return domain;
}
