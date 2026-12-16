import { reduxForm } from 'redux-form';

import Form from 'components/Form';

export default reduxForm({
  form: 'filter',
  destroyOnUnmount: false,
  keepDirtyOnReinitialize: true,
})(Form);
