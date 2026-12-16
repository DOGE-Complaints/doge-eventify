import asyncComponent from 'core/components/asyncComponent';

export const TermsPage = asyncComponent({
  resolve: () => import(/* webpackChunkName: "terms" */ './Terms'),
});

export const PrivacyPage = asyncComponent({
  resolve: () => import(/* webpackChunkName: "privacy" */ './Privacy'),
});
