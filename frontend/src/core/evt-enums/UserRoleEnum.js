import BaseEnum from './baseEnum';

class UserRoleEnum extends BaseEnum {}

UserRoleEnum.initEnum(['GUEST', 'USER', 'ADMIN']);

export default UserRoleEnum;
