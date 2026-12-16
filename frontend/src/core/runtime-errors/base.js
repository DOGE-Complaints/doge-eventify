const defineProperty = Object.defineProperty;

function BaseError(message) {
  this.message = message;

  const cname = this.constructor.name;
  if (cname && cname !== this.name) {
    defineProperty(this, 'name', {
      configurable: true,
      value: cname,
      writable: true,
    });
  }

  if (typeof Error.captureStackTrace === 'function') {
    Error.captureStackTrace(this, this.constructor);
  } else {
    defineProperty(this, 'stack', {
      configurable: true,
      enumerable: false,
      value: new Error(message).stack,
      writable: true,
    });
  }
}

BaseError.prototype = Object.create(Error.prototype);
BaseError.prototype.constructor = BaseError;
BaseError.prototype.name = 'BaseError';

module.exports = BaseError;
