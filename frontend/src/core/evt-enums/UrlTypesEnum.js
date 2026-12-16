import BaseEnum from './baseEnum';

class UrlTypesEnum extends BaseEnum {}

UrlTypesEnum.initEnum([
  'FACEBOOK',
  'TWITTER',
  'VKONTAKTE',
  'INSTAGRAM',
  'YOUTUBE',
  'GLOBE',
  'EXTERNAL_SIGNUP',
]);

export default UrlTypesEnum;
