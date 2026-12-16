import asyncComponent from 'core/components/asyncComponent';

export default asyncComponent({
  resolve: import(/* webpackChunkName: "about-us" */ './AboutUs'),
});
