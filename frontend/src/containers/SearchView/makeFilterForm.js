import { reduxForm } from 'redux-form';
import _ from 'lodash';

import Form from 'components/Form';

export default (name, component = Form, opts = {}) => {
  return reduxForm({
    form: _.camelCase(`${name} searchProviderFilter`),
    destroyOnUnmount: false,
    keepDirtyOnReinitialize: true,
    ...opts,
  })(component);
};
