const APP = 'eventify';
const API_ACTION_SFX = ['REQUEST', 'SUCCESS', 'FAILURE'];

export default function createReduxDuck(name) {
  const actionTypesFabric = new Proxy(
    {},
    {
      get(target, type) {
        return `${APP}/${name}/${type}`;
      },
    },
  );

  function defineType(type) {
    return actionTypesFabric[type];
  }

  function defineSignals(type) {
    const types = {};
    API_ACTION_SFX.forEach(sfx => {
      types[sfx.toLowerCase()] = `${defineType(type)}_${sfx}`;
    });
    return types;
  }

  function defineSignalsArray(type) {
    return API_ACTION_SFX.map(sfx => `${defineType(type)}_${sfx}`);
  }

  return {
    actionTypesFabric,
    defineType,
    defineSignals,
    defineSignalsArray,
  };
}
