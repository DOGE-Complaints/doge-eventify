export default function defineReadOnlyProp(
  target,
  name,
  value,
  enumerable = true,
) {
  const valueType = typeof value;
  const valueIsObj =
    value != null && (valueType === 'object' || valueType === 'function');

  Object.defineProperty(target, name, {
    value: valueIsObj ? Object.freeze(value) : value,
    enumerable,
    configurable: false,
    writable: false,
  });
}
