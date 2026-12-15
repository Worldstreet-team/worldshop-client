import { LEGAL_UPDATED, type LegalDoc } from './types';

export const terms: LegalDoc = {
  title: 'Terms of Service',
  intro:
    'These terms are the agreement between you and WorldStreet for using WorldStore, the marketplace at shop.worldstreetgold.com. Please read them before you browse, buy or sell.',
  updated: LEGAL_UPDATED,
  sections: [
    {
      heading: 'About these terms',
      body: [
        'WorldStore is the marketplace of the WorldStreet ecosystem. In these terms, "WorldStore", "we" and "us" mean WorldStreet, the operator of the service, and "you" means the person or business using it.',
        'By using WorldStore you agree to these terms, our Privacy Policy and our Cookie Policy. If you do not agree, do not use the service.',
        'If you use WorldStore for a business, you confirm that you are allowed to accept these terms for it.',
      ],
      links: [
        { label: 'Privacy Policy', to: '/privacy' },
        { label: 'Cookie Policy', to: '/cookies' },
      ],
    },
    {
      heading: 'What WorldStore is, and is not',
      body: [
        'WorldStore is a listings and messaging service. Sellers publish listings and run stores and malls. Buyers search, compare, save, make offers and talk to sellers.',
        "We do not own, inspect, store or ship the items listed, and we do not sell them. A listing is the seller's own statement, not ours.",
        'We do not take, hold or pass on payment between buyers and sellers. There is no checkout, no escrow and no buyer protection scheme. You pay the seller directly, in whatever way the two of you agree.',
        'Every sale is a contract between the buyer and the seller only. WorldStore is not a party to it, is not the agent of either side, and cannot refund, reverse or guarantee a payment.',
      ],
    },
    {
      heading: 'Who can use WorldStore',
      body: [
        'You must be at least 18 years old and able to enter a binding contract under the law that applies to you.',
        'You may not use WorldStore if we have banned you, or if the law where you live forbids it.',
      ],
    },
    {
      heading: 'Your account',
      body: [
        'You sign in with your WorldStreet account, which also works across other WorldStreet products. Some features, such as messaging, selling and reviewing, need you to be signed in.',
        'Keep your sign-in details secret and tell us at once if you think someone else has used your account. You are responsible for what is done from your account.',
        'Give accurate information and keep it up to date. Do not open more than one account to get round a limit, a suspension or a ban.',
      ],
    },
    {
      heading: 'Buying',
      body: [
        {
          list: [
            'Check the item, the seller and the price yourself before you pay. Where you can, inspect the item in person.',
            'Sellers price their listings in Nigerian naira. An amount shown in another currency is an estimate from a recent exchange rate, marked with "≈", and is for guidance only.',
            'A price may be fixed, a range, or available on request. An offer you make is a proposal to the seller. If the seller accepts it, the agreement is between the two of you.',
            "Delivery options, delivery dates and return terms shown on a listing are the seller's own promises. We do not deliver items and we do not handle returns.",
            'Never pay a deposit to hold an item or a viewing.',
          ],
        },
      ],
      links: [{ label: 'Safety tips', to: '/safety-tips' }],
    },
    {
      heading: 'Selling',
      body: [
        'When you publish a listing you confirm that:',
        {
          list: [
            'you own the item or have the right to sell it;',
            'the title, description, photos, condition and price are accurate and not misleading;',
            'the item is lawful to sell and is not on our prohibited items list;',
            'the item is available, and you will update or remove the listing when it is not;',
            'you will keep the delivery and return terms you state; and',
            'you follow the laws that apply to you as a seller, including consumer protection and tax law.',
          ],
        },
        'You are responsible for your own taxes, licences and records. We do not collect or pay tax on your sales.',
        'We may limit how many listings you can publish, where they appear and how they rank. We do not promise any number of views, messages or sales.',
      ],
      links: [{ label: 'Prohibited items', to: '/help/prohibited-items' }],
    },
    {
      heading: 'Stores, malls and subscriptions',
      body: [
        'To sell on WorldStore you open a store. A mall groups several stores under one owner, who is responsible for every store in it.',
        'A store or mall needs an active subscription to be visible to buyers. The plan, its price, its billing period and what it includes are shown before you subscribe.',
        "Subscriptions are priced in US dollars and charged to your WorldStreet dollar wallet. Any shop credit you hold is used first. An amount shown in another currency uses that day's rate and is an estimate.",
        'A subscription renews at the end of each billing period until you cancel it. If a renewal cannot be charged, your store or mall may stop being visible until payment is made.',
        'If we change the price of a plan, the new price applies from your next renewal.',
        'Your WorldStreet wallet is provided under the WorldStreet terms that apply to it, not under these terms.',
      ],
    },
    {
      heading: 'Verification and badges',
      body: [
        'A "Verified" badge means the seller has completed our identity check. A "Top rated" label reflects the seller\'s record on WorldStore. Neither is a guarantee of the seller, their items or the outcome of any deal.',
      ],
    },
    {
      heading: 'Messages, offers and reviews',
      body: [
        'Use WorldStore chat to ask questions, agree details and make offers. Keep it lawful and respectful.',
        'To protect users, we may check messages for signs of fraud or abuse, warn you before a risky message is sent, and read a conversation when someone reports it.',
        'Reviews must be honest and about a real dealing with the seller. Do not offer or accept anything in return for a review, and do not review yourself or a competitor.',
        'Sellers may reply to reviews. We may remove reviews and replies that break these terms.',
      ],
    },
    {
      heading: 'Your content',
      body: [
        'You keep ownership of the listings, photos, messages, reviews and other content you put on WorldStore.',
        'You give us a non-exclusive, worldwide, royalty-free licence to host, store, copy, display, adapt and translate that content in order to run and promote WorldStore. The licence lasts for as long as the content is on the service, and for a reasonable time afterwards for backups and records.',
        "You confirm that you have the rights to the content you post, and that it does not infringe anyone else's rights or break any law.",
      ],
    },
    {
      heading: 'What is not allowed',
      body: [
        'You must not use WorldStore to do any of the following:',
        {
          list: [
            'List anything illegal, stolen, counterfeit, unsafe or on our prohibited items list.',
            'Mislead anyone about an item, its condition, its price or who you are.',
            'Ask for a deposit to hold an item or a viewing, or take payment for something you do not intend to supply.',
            'Harass, threaten or discriminate against anyone.',
            "Collect other users' details for spam, or contact them for anything other than a genuine deal.",
            'Post the same listing repeatedly, or in the wrong category, to gain an advantage.',
            'Manipulate reviews, ratings, offers or search results.',
            'Copy, scrape or reuse listings and other content without our written permission.',
            'Interfere with the service, probe it for weaknesses, or get round any limit or security measure.',
            'Pretend to be WorldStore, WorldStreet or another person.',
          ],
        },
      ],
    },
    {
      heading: 'Reports and moderation',
      body: [
        'You can report a listing, a store, a mall or a message from its page. We aim to review reports within 24 hours, and we do not tell the person reported who made the report.',
        'We may remove or edit listings and other content, limit features, suspend a store or mall, or ban an account where we believe these terms or the law have been broken, or where it is needed to protect users. Where it is reasonable and lawful, we will tell you why.',
        'We do not review every listing before it is published, and removing some content does not make us responsible for the rest.',
      ],
    },
    {
      heading: 'Problems with a deal',
      body: [
        'If something goes wrong with a deal, take it up with the other person first. You can also report them to us, and we can act on their listing, store or account.',
        'We cannot recover money, items or delivery costs for you, and we do not decide disputes between buyers and sellers. If you have lost money, tell your bank and the police straight away and keep the chat as evidence.',
        'Nothing in these terms limits the rights a buyer has against a seller under consumer law.',
      ],
    },
    {
      heading: 'The service',
      body: [
        'We work to keep WorldStore available and accurate, but it is provided "as is" and "as available". We may change, pause or withdraw any part of it.',
        'We do not promise that listings are accurate, that items are lawful, safe or as described, that users are who they say they are, or that a deal will complete.',
        'Distances, delivery dates, converted prices and price histories are estimates.',
      ],
    },
    {
      heading: 'Our liability',
      body: [
        'Nothing in these terms excludes or limits liability that the law does not allow us to exclude or limit. That includes liability for fraud, for death or personal injury caused by negligence, and any rights you have as a consumer.',
        'Subject to that, we are not liable for:',
        {
          list: [
            "what other users do or fail to do, including a seller's failure to supply an item or a buyer's failure to pay;",
            'the quality, safety, legality or delivery of any item;',
            'any payment made between users; or',
            'loss of profit, business, data or goodwill, or any indirect or consequential loss.',
          ],
        },
        'Subject to the same limit, our total liability to you in any 12 months will not be more than the subscription fees you paid us in that period.',
      ],
    },
    {
      heading: 'If you cause us a loss',
      body: [
        'If you break these terms or the law and a claim is made against us as a result, you agree to cover our reasonable losses and costs from that claim.',
      ],
    },
    {
      heading: 'Ending or suspending your use',
      body: [
        'You can stop using WorldStore at any time. To close your WorldStreet account, contact support through your WorldStreet dashboard. Closing it removes your store and listings from the marketplace.',
        'We may suspend or end your access if you break these terms, if the law requires it, or if your use puts other users or the service at risk.',
        'Terms that by their nature should continue, such as those on content, liability and disputes, continue after your use ends.',
      ],
    },
    {
      heading: 'Changes to these terms',
      body: [
        'We may update these terms as the service or the law changes. We will post the new version here with its date, and where a change is significant we will give notice on WorldStore before it applies. Using WorldStore after a change takes effect means you accept it.',
      ],
    },
    {
      heading: 'Governing law and disputes',
      body: [
        'These terms are governed by the laws of the Federal Republic of Nigeria.',
        'If you have a complaint, contact us first so we can try to put it right. If we cannot resolve it, the courts of Nigeria have jurisdiction. This does not limit any right you have as a consumer to bring a claim where you live.',
      ],
    },
    {
      heading: 'Contact',
      body: ['Questions about these terms? Reach the team from your WorldStreet dashboard or through the Contact us page.'],
      links: [{ label: 'Contact us', to: '/help/contact' }],
    },
  ],
};
