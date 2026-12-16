const nextRoutes = require('next-routes');
const routes = nextRoutes();

const APP_ROUTES = [
  /* Events */
  {
    name: 'index',
    page: 'events',
    pattern: '/',
  },
  {
    name: 'events',
    pattern: '/events',
  },
  {
    name: 'mobile-filter',
    page: 'mobile-filter',
    pattern: '/m-filter',
  },
  // TODO: /create-profile
  // TODO: /add-your-city

  /* Affiche */
  {
    name: 'embedded-events',
    pattern: '/embedded-events',
  },
  {
    name: 'affiche-ui-config',
    pattern: '/affiche-ui-config/:afficheId',
  },

  /* Event */
  {
    name: 'event',
    page: 'event',
    pattern: '/events/:eventId(\\d+):eventSlug(\\-[a-zA-Z0-9\\-]+)?',
  },
  /* Auth */
  {
    name: 'login',
    pattern: '/login',
  },
  {
    name: 'signup',
    pattern: '/signup',
  },
  {
    name: 'forgot-password',
    pattern: '/forgot-password',
  },
  /* User */
  {
    name: 'account',
  },
  {
    name: 'my-languages',
  },
  {
    name: 'my-events',
    pattern: '/my-events/:organiserId?',
  },
  /* Event form */
  {
    name: 'add-event',
  },
  {
    page: 'add-event',
    name: 'edit-event',
    pattern: '/edit-event/:eventId',
  },
  /* Organiser form */
  {
    name: 'edit-organiser',
    pattern: '/edit-organiser/:organiserId',
  },
  {
    name: 'organiser-notifications',
    pattern: '/organiser-notifications/:organiserId',
  },
  /* Calendar */
  {
    name: 'organiser-calendar',
    pattern: '/organiser-calendar/:organiserCalendarToken',
  },
  {
    name: 'my-calendar',
    pattern: '/my-calendar/:organiserId/:paymentStatus?',
  },
  {
    name: 'calendar-payment',
    pattern: '/calendar-payment/:organiserId',
  },

  /* Sitemap */
  {
    name: 'sitemap',
    pattern: '/allevents/:country?/:city?/:format?/:tag?',
  },

  /* Ticket Settings */
  {
    name: 'ticket-settings',
    pattern: '/bookings/configurations',
  },

  /* Forms and form builder */
  {
    name: 'organiser-forms',
    pattern: '/my-forms/:organiserId?',
  },
  {
    name: 'form-builder',
    pattern: '/my-forms/:organiserId/:formId',
  },

  /* Open bookings */
  {
    name: 'open-bookings',
    pattern: '/open-bookings/:organiserId?/:eventId?',
  },

  /* Content pages */
  {
    name: 'about-us',
  },
  {
    name: 'calendar',
  },
  {
    name: 'company-values',
  },
  {
    name: 'pricing',
  },
  {
    name: 'privacy',
  },
  {
    name: 'terms',
  },
  {
    name: '404',
  },
  /* Admin */
  {
    name: 'admin',
    pattern: '/admin/:view?',
  },
  /* Organisers */
  {
    name: 'demo-profiles',
    pattern: '/demo-profiles/:action?',
  },
  {
    name: 'organisers',
  },
  {
    name: 'organiser-profile',
    pattern: '/organiser/:organiserId',
  },
  {
    name: 'organiser-profile-by-alias',
    page: 'organiser-profile',
    pattern: '/:organiserAlias',
  },
];

APP_ROUTES.forEach(route => routes.add(route));

module.exports = routes;
