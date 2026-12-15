import { LEGAL_UPDATED, type LegalDoc } from './types';

export const privacy: LegalDoc = {
  title: 'Privacy Policy',
  intro: 'This policy explains what personal data WorldStore collects, why, who sees it, and the choices and rights you have.',
  updated: LEGAL_UPDATED,
  sections: [
    {
      heading: 'Who is responsible for your data',
      body: [
        'WorldStore is operated by WorldStreet, which decides how and why your personal data is used on this service. WorldStore uses your WorldStreet account, so some of your data is shared with the wider WorldStreet ecosystem, as described below.',
        'To ask about your data or use your rights, contact us from your WorldStreet dashboard or through the Contact us page.',
      ],
      links: [{ label: 'Contact us', to: '/help/contact' }],
    },
    {
      heading: 'Data you give us',
      body: [
        {
          terms: [
            ['Account', 'Your name and email address from your WorldStreet account and, if you add them, your phone number, date of birth and gender.'],
            ['Store or mall', 'Its name, description, logo and banner, location, and the phone number, WhatsApp number, email address and website you choose to show.'],
            ['Listings', 'Titles, descriptions, photos, prices, condition, location, and delivery and return terms.'],
            ['Messages and offers', 'What you write to other users in chat, and the offers you make or receive.'],
            ['Reviews and reports', 'Ratings and reviews you leave, replies to them, and reports you send us, with any details you add.'],
            ['Identity checks', 'If you apply for a verified badge, the information needed to confirm who you are.'],
            ['Subscriptions', 'For sellers and mall owners: your plan, billing dates, charges and their status. Payment comes from your WorldStreet wallet. We do not collect card or bank details on WorldStore.'],
          ],
        },
      ],
    },
    {
      heading: 'Data we collect as you use WorldStore',
      body: [
        {
          terms: [
            ['Usage', 'The pages and listings you view, your searches, and actions such as contacting a seller.'],
            ['Device and connection', 'Browser and device type, language, IP address, and the date and time of requests, recorded in server logs.'],
            ['Location', 'The area you choose for "Shopping near". If you let your browser share your location, it is used on your device to find the nearest area. We keep the area, not your coordinates.'],
            ['Preferences', 'Your language and currency.'],
          ],
        },
        'Saved listings and searches, recently viewed items, recent searches, your compare list, hidden listings and sellers, price alerts and followed stores are kept in your browser on your device. Clearing your browser storage removes them. Our Cookie Policy lists them.',
      ],
      links: [{ label: 'Cookie Policy', to: '/cookies' }],
    },
    {
      heading: 'How we use your data',
      body: [
        'We use personal data only where the law gives us a reason to. Those reasons are set beside each use.',
        {
          terms: [
            ['To provide the service', 'Showing listings and stores, delivering messages and offers, and running your account and subscription. This is needed for our contract with you.'],
            ['To keep WorldStore safe', 'Detecting and preventing fraud, scams, spam and abuse, reviewing reports, and enforcing our terms. This is in our legitimate interests and, in places, a legal duty.'],
            ['To improve the service', 'Understanding how WorldStore is used, fixing problems, ranking search results and showing relevant listings, such as items near you. This is in our legitimate interests.'],
            ['To contact you', 'Notifications about messages, offers, your listings and your subscription, and notices about changes to our terms. This is needed for our contract with you.'],
            ['With your consent', 'Using your device location, and sending marketing where the law requires consent. You can withdraw consent at any time.'],
            ['To comply with the law', 'Keeping records and answering lawful requests from authorities.'],
          ],
        },
        'We do not sell your personal data, and we do not use it for third-party advertising.',
      ],
    },
    {
      heading: 'What other people can see',
      body: [
        {
          list: [
            'Listings, store and mall pages, reviews and seller replies are public. Anyone can see them without signing in, and search engines may index them.',
            'Contact details you put on a listing or store page, such as a phone or WhatsApp number, are visible to anyone browsing. Only add details you are happy to make public.',
            'Reviews show a shortened form of your name.',
            'The person you message sees your name, your messages and your offers.',
            'When you report someone, we do not tell them who made the report.',
          ],
        },
      ],
    },
    {
      heading: 'Who we share data with',
      body: [
        {
          terms: [
            ['WorldStreet services', 'Your account is shared across the WorldStreet ecosystem, so your profile and sign-in are the same on each product, and subscriptions are charged to your WorldStreet wallet.'],
            ['Service providers', 'Companies that work for us under contract: our sign-in provider (Clerk), hosting and storage providers, and providers of communications such as email. They may use your data only to provide their service to us.'],
            ['Authorities', 'Regulators, courts and law enforcement, where the law requires it or where it is needed to protect someone, prevent fraud or defend a legal claim.'],
            ['A successor', 'If WorldStreet or WorldStore is reorganised or sold, the new owner, on the terms of this policy.'],
          ],
        },
      ],
    },
    {
      heading: 'Transfers to other countries',
      body: [
        'Some of our service providers store or process data in other countries. When personal data leaves your country, we rely on a transfer mechanism the law allows, such as contractual safeguards.',
      ],
    },
    {
      heading: 'How long we keep it',
      body: [
        'We keep account, store and listing data while your account is open. Messages, offers, reviews and reports are kept for as long as they are needed by the people involved, for safety, and to handle disputes.',
        'After you close your account we delete or anonymise your personal data, except what we must keep longer to meet a legal duty, resolve a dispute, prevent fraud or enforce our terms.',
        'Server logs are kept for a limited time and then deleted.',
      ],
    },
    {
      heading: 'Security',
      body: [
        'We protect your data with measures such as encrypted connections, access controls and limiting which staff can see it. No online service can be completely secure, so keep your sign-in details secret and tell us at once if you think your account has been misused.',
        'If a breach is likely to put your rights at risk, we will tell you and the regulator as the law requires.',
      ],
    },
    {
      heading: 'Your rights',
      body: [
        'Depending on where you live, you have the right to:',
        {
          list: [
            'ask for a copy of the personal data we hold about you;',
            'have inaccurate data corrected;',
            'have your data deleted;',
            'restrict or object to how we use it, including for direct marketing;',
            'receive your data in a form you can take to another service;',
            'withdraw consent you have given; and',
            'complain to a data protection authority.',
          ],
        },
        'You can edit your profile, store and listings yourself at any time. For anything else, contact us. We may need to confirm who you are, and we will answer within the time the law sets.',
        'If you are in Nigeria, you can complain to the Nigeria Data Protection Commission. Elsewhere, you can contact your local data protection authority.',
      ],
    },
    {
      heading: 'Children',
      body: [
        'WorldStore is for adults. We do not knowingly collect data from anyone under 18. If you believe a child has given us personal data, contact us and we will remove it.',
      ],
    },
    {
      heading: 'Links and other services',
      body: [
        "WorldStore links to other WorldStreet products, to sellers' own websites and to apps such as WhatsApp. When you leave WorldStore, or continue a conversation in another app, that service's own privacy policy applies.",
      ],
    },
    {
      heading: 'Changes to this policy',
      body: [
        'We may update this policy as the service or the law changes. We will post the new version here with its date, and where a change is significant we will give notice on WorldStore before it applies.',
      ],
    },
    {
      heading: 'Contact',
      body: ['Questions about your data? Reach the team from your WorldStreet dashboard or through the Contact us page.'],
      links: [{ label: 'Contact us', to: '/help/contact' }],
    },
  ],
};
