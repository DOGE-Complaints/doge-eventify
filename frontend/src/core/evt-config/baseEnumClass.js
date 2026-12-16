import { Enum } from 'enumify';

export default class BaseEnum extends Enum {
  static initEnumFromNameDescArr(enumDescription = 'Enum', arr = []) {
    const enumValues = arr.reduce((acc, str) => {
      const [name, desc] = str.split('/');
      return {
        ...acc,
        [name]: {
          symbol: Symbol(`${enumDescription}: ${desc}`),
        },
      };
    }, {});

    Object.defineProperty(this, 'all', {
      get() {
        return this.enumValues;
      },
      set() {},
      configurable: false,
      enumerable: true,
    });

    return super.initEnum(enumValues);
  }

  static of(name) {
    if (name instanceof BaseEnum) {
      return name;
    }

    return super.enumValueOf(name.toUpperCase());
  }
}
