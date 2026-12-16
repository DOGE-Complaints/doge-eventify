import { Enum } from 'enumify';

export default class BaseEnum extends Enum {
  static get all() {
    return this.enumValues;
  }

  static get allNames() {
    return this.enumValues.map(o => o.name);
  }

  static of(name) {
    if (name instanceof this) {
      return name;
    }

    if (typeof name !== 'string') {
      throw new TypeError(
        `[BaseEnum.of] Invalid argument \`name\`, expected a string, but got ${
          name
        }`,
      );
    }

    return super.enumValueOf(name.toUpperCase());
  }
}
