const UAParser = require('ua-parser-js');
const _ = require('lodash');

const compareVersions = require('./compareVersions');

const isUnsupportedBrowser = browser => {
  const { name } = browser;
  const version = _.toString(browser.version);

  switch (name) {
    case 'IE':
    case 'Opera Mini':
      return true;
    case 'Opera':
      return compareVersions(version, '45.0.0') < 0;
    case 'Edge':
      return compareVersions(version, '14.0.0') < 0;
    case 'Safari':
      return compareVersions(version, '9.0.0') < 0;
    case 'Firefox':
      return compareVersions(version, '53.0.0') < 0;
    default:
      return false;
  }
};

const isUnsupportedOS = os => {
  const { name } = os;
  const version = _.toString(os.version);

  switch (name) {
    case 'Android':
      return compareVersions(version, '4.4.0') < 0;
    case 'iOS':
      return compareVersions(version, '8.0') < 0;
    default:
      return false;
  }
};

module.exports = uaHeader => {
  const ua = new UAParser(uaHeader);
  const userBrowser = ua.getBrowser();
  const userOS = ua.getOS();

  return isUnsupportedBrowser(userBrowser) || isUnsupportedOS(userOS);
};
