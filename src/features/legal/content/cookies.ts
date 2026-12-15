import { LEGAL_UPDATED, type LegalDoc } from './types';

export const cookies: LegalDoc = {
  title: 'Cookie Policy',
  intro:
    'WorldStore uses a small number of cookies and similar browser storage to keep you signed in, remember your choices and make the site work. We do not use advertising cookies.',
  updated: LEGAL_UPDATED,
  sections: [
    {
      heading: 'What cookies are',
      body: [
        'A cookie is a small file a website saves in your browser. Local storage and session storage do a similar job: they keep information in your browser so a site can remember it. In this policy, "cookies" covers all three.',
      ],
    },
    {
      heading: 'Needed for the site to work',
      body: [
        {
          terms: [
            ['Sign-in cookies', 'Set by Clerk, our sign-in provider. They keep you signed in to your WorldStreet account on WorldStore and across WorldStreet products. They last until you sign out or they expire.'],
            ['sessionId, auth-storage', 'Local storage. A random ID that identifies this browser to our servers, and a copy of your basic profile so your account loads quickly. They last until you sign out or clear your storage.'],
            ['ws-chunk-reload', 'Session storage. Lets a page reload once after we update the site. It is removed when you close the tab.'],
          ],
        },
      ],
    },
    {
      heading: 'Your preferences',
      body: [
        {
          terms: [
            ['ws-area', 'Cookie, one year. The area you chose for "Shopping near".'],
            ['ws-view', 'Cookie, one year. Whether you see search results as a grid or a list.'],
            ['ws-language, ws-currency', 'Local storage. The language and currency you chose.'],
            ['ws-rates', 'Local storage. Recent exchange rates, so converted prices show without a wait. Refreshed on each visit and replaced after seven days.'],
            ['ws:place', 'Local storage. The state nearest to you, worked out on your device if you allow location.'],
            ['ws:balance-hidden', 'Local storage. Whether you have hidden your wallet balance.'],
          ],
        },
      ],
    },
    {
      heading: 'Features you use',
      body: [
        'These lists stay in your browser so they are there when you come back.',
        {
          terms: [
            ['ws:saved, ws:saved-searches', 'Local storage. Listings and searches you saved, kept separately for each account that signs in on this device.'],
            ['ws:alerts', 'Local storage. Your price and search alerts, kept separately for each account that signs in on this device.'],
            ['ws-recent, ws:recently-viewed', 'Cookie, one year, and local storage. Listings you viewed recently.'],
            ['ws:recent-searches', 'Local storage. Your recent searches.'],
            ['ws:compare', 'Local storage. The listings in your compare list.'],
            ['ws-hidden, ws:hidden', 'Cookie, one year, and local storage. Listings and sellers you chose to hide.'],
            ['ws:following', 'Local storage. Stores you follow.'],
            ['ws:notifications', 'Local storage. Notifications shown to you and whether you have read them, kept separately for each account that signs in on this device.'],
            ['ws:p2p:drafts', 'Local storage. Messages you started writing and have not sent, kept separately for each account that signs in on this device.'],
          ],
        },
      ],
    },
    {
      heading: 'What we do not use',
      body: [
        'We do not use advertising cookies, and we do not track you across other websites. We do not currently use third-party analytics cookies. If that changes, we will update this policy first and ask for your consent where the law requires it.',
      ],
    },
    {
      heading: 'Other websites',
      body: [
        "WorldStore links to other WorldStreet products, to sellers' own websites and to apps such as WhatsApp. Those sites set their own cookies under their own policies.",
      ],
    },
    {
      heading: 'Managing cookies',
      body: [
        'You can block or delete cookies and site storage in your browser settings. If you do:',
        {
          list: [
            'you are signed out, and blocking sign-in cookies stops you signing in;',
            'your saved listings, searches, alerts, compare list and hidden items on that device are emptied; and',
            'your language, currency and area go back to the defaults.',
          ],
        },
        'Browsing and searching keep working.',
      ],
    },
    {
      heading: 'Changes and contact',
      body: [
        'We will update this page when the cookies we use change. For how we handle personal data, see our Privacy Policy. For questions, use the Contact us page.',
      ],
      links: [
        { label: 'Privacy Policy', to: '/privacy' },
        { label: 'Contact us', to: '/help/contact' },
      ],
    },
  ],
};
