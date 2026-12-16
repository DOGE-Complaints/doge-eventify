import BaseEnum from './baseEnumClass';

class NodeEnvEnum extends BaseEnum {}

NodeEnvEnum.initEnumFromNameDescArr('NodeEnv', [
  'DEV/Development',
  'TEST/Test',
  'PROD/Production',
]);

export default NodeEnvEnum;
