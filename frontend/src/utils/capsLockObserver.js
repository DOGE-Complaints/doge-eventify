export default class CapsLockObserver {
  constructor() {
    this.status = false;
    this.observers = [];
    this.isApple = navigator && /Mac|iPad|iPhone|iPod/.test(navigator.platform);

    if (typeof window !== 'undefined') {
      this.initEvents();
    } else {
      throw new Error('Init CapsLockObserver in non-browser enviroment');
    }
  }

  initEvents() {
    window.addEventListener('onfocus', () => {
      window.addEventListener('onkeypress', this.correctStatus);
    });

    if (this.isApple) {
      window.addEventListener('onkeydown', event => {
        const e = event || window.event;
        if (e.keyCode === 20) this.setStatus(true);
      });

      window.addEventListener('onkeyup', event => {
        const e = event || window.event;
        if (e.keyCode === 20) this.setStatus(false);
      });
    } else {
      let pressed = false;

      window.addEventListener('onkeydown', event => {
        const e = event || window.event;

        if (!pressed && e.keyCode === 20) {
          this.setStatus(!status);
          pressed = true;
        }
      });

      window.addEventListener('onkeyup', event => {
        const e = event || window.event;
        if (pressed && e.keyCode === 20) pressed = false;
      });
    }
  }

  observe = observer => {
    const len = this.observers.push(observer);
    return len - 1;
  };

  disconnect = index => {
    if (this.observers[index] !== undefined) {
      this.observers.splice(index, 1);
    }
  };

  setStatus = flag => {
    if (this.status !== flag) {
      const length = this.observers.length;
      let index = 0;
      while (index < length) this.observers[index++](flag);
      this.status = flag;
    }
  };

  correctStatus = event => {
    const e = event || window.event;
    const code = e.charCode || e.keyCode;
    const shift = e.shiftKey;

    if (code < 123 && code > 96) {
      window.removeEventListener('onkeypress', this.correctStatus);
      this.setStatus(shift);
    } else if (code < 91 && code > 64 && !(this.isApple && shift)) {
      window.removeEventListener('onkeypress', this.correctStatus);
      this.setStatus(!shift);
    }
  };
}
