/* Public lodging-widget settings only; never add passwords or private API keys.
   Every property is disabled until its actual account, inquiry-only setting and
   generated Search Box code are reviewed. Clinical assessment is separate. */
(() => {
  const settings = {};
  settings.villa = Object.freeze({
  enabled: false,
  provider: 'lodgify',
  mode: 'inquiry-only',
  // Set true only after verifying Inquiry Only for every rental exposed by the widget/fallback.
  // This flag records that check; it does not change Lodgify's server-side settings.
  inquiryOnlyVerified: false,
  allowLocalPreview: false,
  // Use exactly the HTTPS script URL from your newly generated Search Box code.
  scriptUrl: '',
  rootId: 'lodgify-search-bar',
  // Copy the generated data-* attributes verbatim; these are public widget values.
  widgetAttributes: {
    'data-website-id': '',
    'data-language-code': 'en',
    'data-search-page-url': '',
    'data-new-tab': 'true'
  },
  // Optional verified, public Lodgify booking page, used if the embed fails.
  fallbackUrl: ''
});
  settings.paradise = Object.freeze({
  enabled: false,
  provider: 'lodgify',
  mode: 'inquiry-only',
  // Set true only after verifying Inquiry Only for every rental exposed by the widget/fallback.
  // This flag records that check; it does not change Lodgify's server-side settings.
  inquiryOnlyVerified: false,
  allowLocalPreview: false,
  // Use exactly the HTTPS script URL from your newly generated Search Box code.
  scriptUrl: '',
  rootId: 'lodgify-search-bar',
  // Copy the generated data-* attributes verbatim; these are public widget values.
  widgetAttributes: {
    'data-website-id': '',
    'data-language-code': 'en',
    'data-search-page-url': '',
    'data-new-tab': 'true'
  },
  // Optional verified, public Lodgify booking page, used if the embed fails.
  fallbackUrl: ''
});
  settings.echo = Object.freeze({
  enabled: false,
  provider: 'lodgify',
  mode: 'inquiry-only',
  // Set true only after verifying Inquiry Only for every rental exposed by the widget/fallback.
  // This flag records that check; it does not change Lodgify's server-side settings.
  inquiryOnlyVerified: false,
  allowLocalPreview: false,
  // Use exactly the HTTPS script URL from your newly generated Search Box code.
  scriptUrl: '',
  rootId: 'lodgify-search-bar',
  // Copy the generated data-* attributes verbatim; these are public widget values.
  widgetAttributes: {
    'data-website-id': '',
    'data-language-code': 'en',
    'data-search-page-url': '',
    'data-new-tab': 'true'
  },
  // Optional verified, public Lodgify booking page, used if the embed fails.
  fallbackUrl: ''
});
  window.MOKSHA_GROUP_BOOKING = Object.freeze(settings);
  window.MOKSHA_BOOKING = settings[document.body.dataset.property] || Object.freeze({enabled:false});
})();
