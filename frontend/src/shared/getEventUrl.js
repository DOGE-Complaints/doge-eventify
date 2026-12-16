const _ = require('lodash');

module.exports = event => {
  if (_.isEmpty(event)) return '';

  let returnValue = '';
  const id = event.id || event.eventId;
  const slug = event.slug;

  if (_.isString(slug)) {
    returnValue = `/events/${id}-${slug}`;
  } else {
    returnValue = `/events/${id}`;
  }

  return returnValue;
};
