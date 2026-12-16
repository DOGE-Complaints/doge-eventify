const session = require('../src/shared/session');

module.exports = () => (req, res, next) => {
  if (req.session) {
    return next();
  }

  req.session = session.all(req);
  next();
};
