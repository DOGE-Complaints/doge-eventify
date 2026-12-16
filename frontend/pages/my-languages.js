import React from 'react';
import { page } from 'page-hocs';
import { UserLanguagesSelectView } from 'containers/UserLanguagesSelectContainer';

class UserLanguagesPage extends React.Component {
  render() {
    return <UserLanguagesSelectView />;
  }
}

export default page()(UserLanguagesPage);
