import _ from 'lodash';

/**
 * Queues a function to be executed.
 */
const makeQueue = function() {
  let pending = [];

  function next() {
    let fn = pending.shift();
    if (fn) {
      fn(next);
    }
  }

  return function(fn) {
    pending.push(fn);
    if (pending.length === 1) next();
  };
};

const defaultSettings = {
  minimum: 0.08,
  speed: 200,
  trickle: true,
  trickleSpeed: 200,
};

class SyntheticProgress {
  constructor(settings) {
    this.settings = {
      ...defaultSettings,
      ...settings,
    };

    this.status = null;
    this.queue = makeQueue();
    this.listeners = new Set();
  }

  get isStarted() {
    return typeof this.status === 'number';
  }

  /**
   * Converts a status (`0..1`) to a percentage (`0..100`)
   */
  get percent() {
    if (this.isStarted) {
      return (this.status * 100).toFixed(5);
    }

    return 0;
  }

  /**
   * Converts a status (`0..1`) to a inverted percentage (`100..0`)
   */
  get remainingPercent() {
    if (this.isStarted) {
      return 100 - this.percent;
    }

    return 0;
  }

  set(pos) {
    const { minimum, speed } = this.settings;
    const n = _.clamp(pos, minimum, 1);

    this.status = n === 1 ? null : n;

    this.queue(next => {
      this.emitChange();
      setTimeout(next, speed);
    });

    return this;
  }

  start() {
    if (!this.status) this.set(0);

    const { trickle, trickleSpeed } = this.settings;

    const work = () => {
      setTimeout(() => {
        if (!this.status) return;
        this.trickle();
        work();
      }, trickleSpeed);
    };

    if (trickle) work();

    return this;
  }

  done(force) {
    if (!this.status) return this;

    if (force) return this.set(1);

    return this.inc(0.3 + 0.5 * Math.random()).set(1);
  }

  inc(amount) {
    let n = this.status;

    if (!n) {
      return this.start();
    } else if (n > 1) {
      return this;
    } else {
      if (typeof amount !== 'number') {
        if (n >= 0 && n < 0.2) {
          amount = 0.1;
        } else if (n >= 0.2 && n < 0.5) {
          amount = 0.04;
        } else if (n >= 0.5 && n < 0.8) {
          amount = 0.02;
        } else if (n >= 0.8 && n < 0.99) {
          amount = 0.005;
        } else {
          amount = 0;
        }
      }

      n = _.clamp(n + amount, 0, 0.994);
      return this.set(n);
    }
  }

  trickle() {
    return this.inc();
  }

  onChange(cb) {
    if (this.listeners.has(cb)) {
      throw new Error(
        `SyntheticProgress onChange listener already exising: ${cb}`,
      );
    }

    this.listeners.add(cb);
  }

  emitChange() {
    this.listeners.forEach(cb => cb(this));
  }
}

export default SyntheticProgress;
