import _ from 'lodash';

export default (newObj = {}, oldObj = {}) => {
  const diff = _.difference(_.keys(oldObj), _.keys(newObj));

  if (!diff.length) return newObj;

  const nullableObjectWithRemovedKeys = _.zipObject(
    diff,
    _.times(diff.length, () => null),
  );

  return {
    ...newObj,
    ...nullableObjectWithRemovedKeys,
  };
};
