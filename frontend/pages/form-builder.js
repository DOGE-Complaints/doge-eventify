import React from 'react';
import _ from 'lodash';

import { page } from 'page-hocs';
import FormBuilder from 'containers/FormBuilder';

class FormBuilderPage extends React.Component {
  static async getInitialProps({ query }) {
    const { organiserId, formId } = query;

    return {
      organiserId,
      formId,
    };
  }

  render() {
    const { organiserId, formId } = this.props;
    return (
      <FormBuilder organiserId={_.parseInt(organiserId, 10)} formId={formId} />
    );
  }
}

export default page({ requiredAuth: true })(FormBuilderPage);
