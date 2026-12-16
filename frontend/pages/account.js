import { page } from 'page-hocs';
import AccountPage from 'containers/AccountPage';

export default page({
  requiredAuth: true,
})(AccountPage);
