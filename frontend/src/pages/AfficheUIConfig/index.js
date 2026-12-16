import asyncComponent from 'core/components/asyncComponent';

export default asyncComponent({
  resolve: () =>
    import(/* webpackChunkName: "affiche-ui-config" */ './AfficheUIConfig'),
});
