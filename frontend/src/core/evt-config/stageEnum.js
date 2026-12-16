import BaseEnum from './baseEnumClass';

class StageEnum extends BaseEnum {}

StageEnum.initEnumFromNameDescArr('Stage', [
  'DEV/Development',
  'UAT/UAT',
  'PROD/Production',
]);

export default StageEnum;
