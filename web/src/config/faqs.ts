// Shared with the support widget's self-serve panel — one FAQ list backing both the marketing
// page and the global support surface.
export interface Faq {
  question: string;
  answer: string;
}

export const faqs: Faq[] = [
  {
    question: 'What can I make with Felicito?',
    answer:
      'Four things: group cards that everyone signs together, 1-on-1 cards with one heartfelt message for one special person, animated invitations with built-in RSVPs, and wish-list registries you can share on their own or link to an invitation.',
  },
  {
    question: 'How much does it cost?',
    answer:
      'You get 5 free credits when you sign up — no credit card required. Each card or invitation you create uses 1 credit, and registries are free. When you run out, you can buy more credits or redeem a promo code. No subscriptions.',
  },
  {
    question: 'Do people need an account to sign a card, RSVP, or use a registry?',
    answer:
      'No. Only the person creating needs an account. Contributors sign group cards, guests RSVP, and gift-givers reserve registry items straight from the link.',
  },
  {
    question: 'How do I share what I made?',
    answer:
      'Every card, invitation, and registry has a link you can send by text, email, or social media. Group cards also come with a QR code you can print for in-person events, and 1-on-1 cards can be emailed to the recipient right away or scheduled for a later date.',
  },
  {
    question: 'How do invitations and RSVPs work?',
    answer:
      'Guests open your invitation, RSVP with their name and email (including plus-ones), and can add the event to their calendar. You track responses from your dashboard, can send reminders, and can link your registry so guests know what to bring.',
  },
  {
    question: 'How does the registry prevent duplicate gifts?',
    answer:
      'Add gifts from any store by pasting a link. When a guest reserves an item, it is marked as taken for everyone else, so nobody buys the same thing twice.',
  },
  {
    question: 'Can I make edits after sharing?',
    answer:
      'Yes. You can update your card, invitation, or registry anytime, and everyone with the link sees the latest version.',
  },
  {
    question: 'Can my team or business use Felicito?',
    answer:
      "Yes. With Felicito for Business, you can create an organization, share credits across your team, and get reminders before your clients' big days.",
  },
  {
    question: 'Is Felicito really open source?',
    answer:
      'Yes! Felicito is fully open source. You can inspect the code, self-host it on your own infrastructure, or contribute on GitHub at https://github.com/Babystep-Technologies/felicito.',
  },
  {
    question: 'Is my data safe?',
    answer:
      'Yes. Your data is encrypted in transit, and we never sell it or share it without your permission. Because the code is public, you can see exactly how it is handled.',
  },
  {
    question: 'How do I get help?',
    answer:
      'Click the support button in the corner of any page. Once you are signed in, choose "Message us" to start a conversation, and track your requests under "View my requests". We aim to reply within one business day.',
  },
];
