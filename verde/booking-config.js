/* Public widget configuration only. Never put account passwords or API secrets here.
   Copy account-specific values from Lodgify > Website Builder > External Widgets.
   Disabled by default; the existing local-only CSP is deliberately unchanged.
   See BOOKING-INTEGRATION.md before enabling or allowing provider origins. */
window.MOKSHA_BOOKING = Object.freeze({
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
