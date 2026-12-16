import { withProps } from 'recompose';

import { page } from 'page-hocs';
import AuthPage from 'containers/AuthUI';

export default page()(withProps({ initialTab: 'login' })(AuthPage));
