// Polyfill Node with `Intl` that has data for all locales.
// See: https://formatjs.io/guides/runtime-environments/#server
const IntlPolyfill = require('intl');
Intl.NumberFormat = IntlPolyfill.NumberFormat;
Intl.DateTimeFormat = IntlPolyfill.DateTimeFormat;

const path = require('path');
const express = require('express');
const next = require('next');
const compression = require('compression');
const helmet = require('helmet');
const _ = require('lodash');
const morgan = require('morgan');

const geoipMiddleware = require('./geoipMiddleware');
const sessionMiddleware = require('./sessionMiddleware');
const userMiddleware = require('./userMiddleware');
const {
  getLocaleDataScript,
  getMessages,
  getLocaleFromRequest,
} = require('./intl');
const logger = require('./logger');
const apiProxy = require('./apiProxy');
const routes = require('../src/routes');

const dev = process.env.NODE_ENV !== 'production';
const customHost = process.env.HOST;
const host = customHost || null; // Let http.Server use its default IPv6/4 host
const prettyHost = customHost || 'localhost';
const port = parseInt(process.env.PORT, 10) || 3000;

const app = next({ dev });
const handler = routes.getRequestHandler(app);

const redirects = [
  /* deprecated event details path */
  {
    from: '/details/:eventId/:instanceId?/:date?',
    to: req => `/events/${req.params.eventId}`,
  },
  /* signup */
  {
    from: '/signup/:email/:code',
    to: req =>
      `/signup?signupEmail=${req.params.email}&signupCode=${req.params.code}`,
  },
  /* forgot-password */
  {
    from: '/password/reset/:email/:token',
    to: req =>
      `/forgot-password?resetPasswordEmail=${
        req.params.email
      }&resetPasswordToken=${req.params.token}`,
  },
];

app.prepare().then(() => {
  const server = express();

  if (!dev) {
    server.use(helmet());
    server.use(compression());
    server.use(morgan('combined'));
  }

  /* Revival: proxy /api and /media to the API service (API_PROXY_TARGET) */
  if (process.env.API_PROXY_TARGET) {
    server.use(['/api', '/media'], apiProxy(process.env.API_PROXY_TARGET));
  }

  /* Setup redirects */
  redirects.forEach(({ from, to, type = 301, method = 'get' }) => {
    server[method](from, (req, res) => {
      const redirectUrl = _.isFunction(to) ? to(req) : to;
      res.redirect(type, redirectUrl);
    });
  });

  /* Setup static */
  const rootStaticDir = path.resolve(__dirname, '..', 'root-static');
  const distStaticDir = path.resolve(__dirname, '..', '.next/static');
  const serviceWorkerFile = path.resolve(
    __dirname,
    '..',
    '.next/service-worker.js',
  );

  server.use('/', express.static(rootStaticDir));
  server.use('/service-worker.js', express.static(serviceWorkerFile));
  server.use('/_next/static', express.static(distStaticDir));

  /* Setup middlewares */
  server.use(geoipMiddleware().middleware);
  server.use(sessionMiddleware());
  server.use(userMiddleware());

  server.get('*', (req, res) => {
    const locale = getLocaleFromRequest(req);

    req.locale = locale;
    req.messages = getMessages(locale);
    req.localeDataScript = getLocaleDataScript(locale);

    return handler(req, res);
  });

  startServer();

  function startServer() {
    server.listen(port, host, err => {
      if (err) {
        logger.error(err.message);
        throw err;
      }

      logger.appStarted(port, prettyHost);
    });
  }
});
