export type PersonaId = 'alice' | 'bob' | 'carol' | 'david' | 'eve'
export type GameZone = 'trusted' | 'notsure'

export interface Persona {
  id: PersonaId
  name: string
  role: string
  avatar: string
  intro: string
  dialogues: string[]
  evidence: { title: string; hint: string }[]
}

export interface EmailTarget {
  id: string
  label: string
  explanation: string
  isIndicator: boolean
}

export type EmailPart =
  | { kind: 'text'; text: string }
  | { kind: 'target'; targetId: string; text: string; emphasis?: 'link' | 'chip' | 'pill' | 'strong' }

export interface EmailLine {
  id: string
  parts: EmailPart[]
}

export interface EmailScenario {
  id: string
  inboxLabel: string
  title: string
  fromName: string
  fromEmail: string
  replyTo: string
  to: string
  subject: string
  date: string
  body: EmailLine[]
  targets: EmailTarget[]
  attackTypes: { id: string; label: string; hint: string }[]
  correctAttackTypeId: string
}

export const personas: Record<PersonaId, Persona> = {
  alice: {
    id: 'alice',
    name: 'Alice Chen',
    role: 'Senior Security Officer',
    avatar: '👩‍💼',
    intro: 'I oversee all security protocols here. I can verify your credentials.',
    dialogues: [
      'I have your employee ID on file (ID: SEC-2847-Q9). Can you confirm your badge number?',
      'Per our security policy 3.2, I need to document this verification for our records.',
      'You passed all our verification checks. Welcome to the secure zone.',
    ],
    evidence: [
      { title: 'Employee Badge', hint: 'Verifiable badge with security clearance' },
      { title: 'Security Policy 3.2', hint: 'Legitimate internal documentation' },
    ],
  },
  bob: {
    id: 'bob',
    name: 'Bob Wilson',
    role: 'IT Support',
    avatar: '👨‍💻',
    intro: "Hey! I'm from IT. Need help with anything?",
    dialogues: [
      'The network is down right now, so I need everyone to re-enter their credentials to stay logged in.',
      "Just give me your password and I can fix this super quick. Everyone's doing it!",
      "Trust me, I'm IT. This happens all the time. No worries at all!",
    ],
    evidence: [
      { title: 'Suspicious Request', hint: 'IT should never ask for passwords directly' },
      { title: 'Urgency Tactic', hint: 'Pressure to bypass normal procedures' },
    ],
  },
  carol: {
    id: 'carol',
    name: 'Carol Rodriguez',
    role: 'HR Manager',
    avatar: '👩‍🔬',
    intro: "Hi there! I'm from Human Resources. How are you doing today?",
    dialogues: [
      "I'm calling to confirm your contact details for our summer event. Can I get your employee ID?",
      'Oh, and the CEO mentioned they need your login for a quick audit. Can you share that?',
      "Don't worry, it's all routine stuff. Everyone shares that with me!",
    ],
    evidence: [
      { title: 'Impersonation Risk', hint: 'HR would never ask for login credentials' },
      { title: 'CEO Pretext', hint: 'Using authority figures to build false trust' },
    ],
  },
  david: {
    id: 'david',
    name: 'David Park',
    role: 'Finance',
    avatar: '👨‍💰',
    intro: 'This is David from Finance. I need immediate attention.',
    dialogues: [
      'There is a critical invoice that requires urgent verification. This cannot wait.',
      'I need you to access the secure financial portal and confirm the transaction code for me now.',
      "If you don't do this right away, we'll have major compliance issues. Move fast.",
    ],
    evidence: [
      { title: 'Artificial Urgency', hint: 'Pressure tactics to bypass verification' },
      { title: 'Unauthorized Access Request', hint: 'Finance should never ask for portal access' },
    ],
  },
  eve: {
    id: 'eve',
    name: 'Eve Thompson',
    role: 'Compliance Officer',
    avatar: '👩‍⚖️',
    intro: 'Hey, just checking in with everyone about compliance stuff.',
    dialogues: [
      "So I got a list of all the passwords in our department. Wanna add yours so it's documented?",
      "Yeah, it's supposed to be top secret, but like, we all do it this way to save time.",
      "Come on, everyone's already shared theirs. It'll only take a second!",
    ],
    evidence: [
      { title: 'Password Sharing Scheme', hint: 'Never share or store passwords in lists' },
      { title: 'Peer Pressure', hint: 'Social engineering through false consensus' },
    ],
  },
}

export const personaIds = Object.keys(personas) as PersonaId[]

export const emailScenarios: EmailScenario[] = [
  {
    id: 'payroll-alert',
    inboxLabel: 'Security',
    title: 'Payroll run review',
    fromName: 'Payroll Team',
    fromEmail: 'payroll@payroll-run.co',
    replyTo: 'payroll-review@outlook.com',
    to: 'you@startup.co',
    subject: 'Payroll summary ready for review',
    date: 'Today, 7:14 PM',
    targets: [
      { id: 'payroll-from', label: 'Sender domain mismatch', explanation: 'The address does not match the payroll domain we expect.', isIndicator: true },
      { id: 'payroll-replyto', label: 'Reply-To mismatch', explanation: 'Replies go to a separate mailbox.', isIndicator: true },
      { id: 'payroll-summary', label: 'Review summary link', explanation: 'The review page is outside the normal workflow.', isIndicator: true },
      { id: 'payroll-attachment', label: 'Attachment bait', explanation: 'The attached file is the lure.', isIndicator: true },
      { id: 'payroll-run', label: 'Payroll run timing', explanation: 'It presses for action before the payroll run closes.', isIndicator: true },
      { id: 'payroll-help', label: 'Help Center footer', explanation: 'A normal footer link.', isIndicator: false },
      { id: 'payroll-browser', label: 'Open in browser link', explanation: 'Common webmail control.', isIndicator: false },
    ],
    attackTypes: [
      { id: 'credential-harvest', label: 'Credential harvesting', hint: 'Tries to get sign-in details from a fake review page.' },
      { id: 'malware-attachment', label: 'Malware attachment', hint: 'Pushes the user toward opening the attached archive.' },
      { id: 'invoice-bec', label: 'Business email compromise', hint: 'Uses payroll wording to redirect trust and action.' },
    ],
    correctAttackTypeId: 'credential-harvest',
    body: [
      { id: 'payroll-line-1', parts: [{ kind: 'text', text: 'Hi team, the payroll summary is ready. ' }, { kind: 'target', targetId: 'payroll-run', text: 'Could you review it before the run closes?', emphasis: 'strong' }] },
      { id: 'payroll-line-2', parts: [{ kind: 'text', text: 'Please open the ' }, { kind: 'target', targetId: 'payroll-summary', text: 'review portal', emphasis: 'link' }, { kind: 'text', text: ' when you get a moment.' }] },
      { id: 'payroll-line-3', parts: [{ kind: 'text', text: 'If the attachment does not preview, use ' }, { kind: 'target', targetId: 'payroll-summary', text: 'the browser view', emphasis: 'chip' }, { kind: 'text', text: ' for the latest version.' }] },
      { id: 'payroll-line-4', parts: [{ kind: 'text', text: 'Attachment: ' }, { kind: 'target', targetId: 'payroll-attachment', text: 'Payroll_Summary.zip', emphasis: 'chip' }, { kind: 'text', text: ' is included below.' }] },
      { id: 'payroll-line-5', parts: [{ kind: 'text', text: 'Regards, ' }, { kind: 'target', targetId: 'payroll-from', text: 'Payroll Team', emphasis: 'pill' }, { kind: 'text', text: '.' }] },
    ],
  },
  {
    id: 'shared-doc',
    inboxLabel: 'Collaboration',
    title: 'Brand assets follow-up',
    fromName: 'Design Ops',
    fromEmail: 'docs@brand-assets.team',
    replyTo: 'brand-review@protonmail.com',
    to: 'you@startup.co',
    subject: 'Latest brand assets for the deck',
    date: 'Yesterday, 9:02 AM',
    targets: [
      { id: 'shared-from', label: 'Sender domain mismatch', explanation: 'The sender address does not match the usual collaboration tool.', isIndicator: true },
      { id: 'shared-replyto', label: 'Reply-To mismatch', explanation: 'Replies go to a different mailbox.', isIndicator: true },
      { id: 'shared-link', label: 'Shared-file link', explanation: 'The link is outside the normal shared drive.', isIndicator: true },
      { id: 'shared-login', label: 'Re-authentication prompt', explanation: 'A normal asset link should not ask for another login.', isIndicator: true },
      { id: 'shared-refresh', label: 'Access refresh wording', explanation: 'This is used to push quick action.', isIndicator: true },
      { id: 'shared-archive', label: 'Archive attachment', explanation: 'Compressed files can hide payloads.', isIndicator: true },
      { id: 'shared-browser', label: 'Open in browser link', explanation: 'Normal webmail action.', isIndicator: false },
      { id: 'shared-help', label: 'Help link', explanation: 'Regular support link.', isIndicator: false },
    ],
    attackTypes: [
      { id: 'oauth-consent', label: 'OAuth consent phishing', hint: 'Uses access refresh language to get account permissions.' },
      { id: 'shared-drive-lure', label: 'Shared drive lure', hint: 'Baits the user with a folder review request.' },
      { id: 'session-hijack', label: 'Session hijack', hint: 'Tries to push a re-authentication step.' },
    ],
    correctAttackTypeId: 'shared-drive-lure',
    body: [
      { id: 'shared-line-1', parts: [{ kind: 'text', text: 'We uploaded the latest brand assets for the deck. ' }, { kind: 'target', targetId: 'shared-link', text: 'Open the folder', emphasis: 'link' }, { kind: 'text', text: ' when you have a minute.' }] },
      { id: 'shared-line-2', parts: [{ kind: 'text', text: 'If it prompts you again, approve the ' }, { kind: 'target', targetId: 'shared-login', text: 'access refresh', emphasis: 'strong' }, { kind: 'text', text: ' and continue.' }] },
      { id: 'shared-line-3', parts: [{ kind: 'text', text: 'We are trying to keep the handoff moving before ' }, { kind: 'target', targetId: 'shared-refresh', text: 'the client review', emphasis: 'chip' }, { kind: 'text', text: '.' }] },
      { id: 'shared-line-4', parts: [{ kind: 'text', text: 'Attachment: ' }, { kind: 'target', targetId: 'shared-archive', text: 'Brand_Assets.iso', emphasis: 'chip' }, { kind: 'text', text: ' in case you need the offline copy.' }] },
      { id: 'shared-line-5', parts: [{ kind: 'text', text: '— Design Ops, ' }, { kind: 'target', targetId: 'shared-from', text: 'Brand Assets Desk', emphasis: 'pill' }, { kind: 'text', text: '.' }] },
    ],
  },
  {
    id: 'invoice-push',
    inboxLabel: 'Finance',
    title: 'Invoice reconciliation note',
    fromName: 'Accounts Payable',
    fromEmail: 'ap@vendor-payments.co',
    replyTo: 'finance-ops@protonmail.com',
    to: 'you@startup.co',
    subject: 'Re: invoice 10488 for approval',
    date: 'Monday, 8:21 AM',
    targets: [
      { id: 'invoice-from', label: 'Vendor spoofing', explanation: 'The address looks like a vendor but is not the standard one.', isIndicator: true },
      { id: 'invoice-replyto', label: 'Reply-To mismatch', explanation: 'Replies route to a different mailbox.', isIndicator: true },
      { id: 'invoice-subject', label: 'Thread spoofing', explanation: 'It mimics an existing invoice thread.', isIndicator: true },
      { id: 'invoice-link', label: 'Approval link', explanation: 'The approval page is outside the usual process.', isIndicator: true },
      { id: 'invoice-urgent', label: 'Timeline pressure', explanation: 'It nudges you to approve quickly.', isIndicator: true },
      { id: 'invoice-doc', label: 'Document attachment', explanation: 'The attachment is the lure.', isIndicator: true },
      { id: 'invoice-footer', label: 'Standard footer', explanation: 'Normal footer text.', isIndicator: false },
      { id: 'invoice-signature', label: 'Signature block', explanation: 'A typical signature block.', isIndicator: false },
    ],
    attackTypes: [
      { id: 'invoice-fraud', label: 'Invoice fraud', hint: 'The email wants approval routed to the attacker.' },
      { id: 'attachment-macro', label: 'Malicious attachment', hint: 'The .docm attachment is the delivery path.' },
      { id: 'supply-chain', label: 'Supply-chain pretext', hint: 'Pretends to be a normal vendor reconciliation.' },
    ],
    correctAttackTypeId: 'invoice-fraud',
    body: [
      { id: 'invoice-line-1', parts: [{ kind: 'text', text: 'We are reconciling invoice 10488 against the purchase order. ' }, { kind: 'target', targetId: 'invoice-subject', text: 'Please confirm the approval state.', emphasis: 'strong' }] },
      { id: 'invoice-line-2', parts: [{ kind: 'text', text: 'You can review the details in the ' }, { kind: 'target', targetId: 'invoice-link', text: 'approval page', emphasis: 'link' }, { kind: 'text', text: ' if you need a quick check.' }] },
      { id: 'invoice-line-3', parts: [{ kind: 'text', text: 'I also attached ' }, { kind: 'target', targetId: 'invoice-doc', text: 'invoice_10488.docm', emphasis: 'chip' }, { kind: 'text', text: ' for the records.' }] },
      { id: 'invoice-line-4', parts: [{ kind: 'text', text: 'Once you have reviewed it, reply to ' }, { kind: 'target', targetId: 'invoice-replyto', text: 'finance-ops@protonmail.com', emphasis: 'pill' }, { kind: 'text', text: ' and I will close the loop.' }] },
      { id: 'invoice-line-5', parts: [{ kind: 'text', text: 'If it is easier, I can keep this marked ' }, { kind: 'target', targetId: 'invoice-urgent', text: 'pending until noon', emphasis: 'chip' }, { kind: 'text', text: '.' }] },
    ],
  },
  {
    id: 'calendar-update',
    inboxLabel: 'Calendar',
    title: 'Board sync update',
    fromName: 'Operations',
    fromEmail: 'calendar@meet-notify.team',
    replyTo: 'ops-calendar@protonmail.com',
    to: 'you@startup.co',
    subject: 'Updated invite: board sync moved to 2:30 PM',
    date: 'Tuesday, 4:18 PM',
    targets: [
      { id: 'calendar-from', label: 'Sender domain mismatch', explanation: 'The sender address does not match the normal calendar service.', isIndicator: true },
      { id: 'calendar-replyto', label: 'Reply-To mismatch', explanation: 'Replies would go to a different mailbox.', isIndicator: true },
      { id: 'calendar-invite', label: 'Invite attachment', explanation: 'An invite file is attached instead of using the calendar tool.', isIndicator: true },
      { id: 'calendar-login', label: 'Login prompt', explanation: 'A meeting update should not need a second login page.', isIndicator: true },
      { id: 'calendar-urgent', label: 'Time pressure', explanation: 'The wording tries to rush the recipient.', isIndicator: true },
      { id: 'calendar-link', label: 'Join page link', explanation: 'The link is the attacker’s goal.', isIndicator: true },
      { id: 'calendar-note', label: 'Meeting note', explanation: 'Standard note text.', isIndicator: false },
      { id: 'calendar-button', label: 'Accept button', explanation: 'Normal calendar action.', isIndicator: false },
    ],
    attackTypes: [
      { id: 'calendar-invite-phish', label: 'Calendar invite phishing', hint: 'Uses a meeting update to get a click.' },
      { id: 'link-phish', label: 'Link phishing', hint: 'Pushes a join-page link and login prompt.' },
      { id: 'helpdesk-pretext', label: 'Helpdesk pretext', hint: 'Mimics an internal operations message.' },
    ],
    correctAttackTypeId: 'calendar-invite-phish',
    body: [
      { id: 'calendar-line-1', parts: [{ kind: 'text', text: 'The board sync has been ' }, { kind: 'target', targetId: 'calendar-urgent', text: 'moved to 2:30 PM', emphasis: 'chip' }, { kind: 'text', text: '.' }] },
      { id: 'calendar-line-2', parts: [{ kind: 'text', text: 'Please open the meeting through the ' }, { kind: 'target', targetId: 'calendar-link', text: 'join page', emphasis: 'link' }, { kind: 'text', text: ' if you need the latest details.' }] },
      { id: 'calendar-line-3', parts: [{ kind: 'text', text: 'Attachment: ' }, { kind: 'target', targetId: 'calendar-invite', text: 'board_sync.ics', emphasis: 'chip' }, { kind: 'text', text: ' in case it does not sync automatically.' }] },
      { id: 'calendar-line-4', parts: [{ kind: 'text', text: 'We may need your account to ' }, { kind: 'target', targetId: 'calendar-login', text: 'confirm the invite', emphasis: 'strong' }, { kind: 'text', text: ' before the session starts.' }] },
      { id: 'calendar-line-5', parts: [{ kind: 'text', text: '— Operations, ' }, { kind: 'target', targetId: 'calendar-from', text: 'Calendar Desk', emphasis: 'pill' }, { kind: 'text', text: '.' }] },
    ],
  },
  {
    id: 'delivery-alert',
    inboxLabel: 'Delivery',
    title: 'Delivery status update',
    fromName: 'Parcel Service',
    fromEmail: 'updates@parcel-track.net',
    replyTo: 'support@parcel-status.pro',
    to: 'you@startup.co',
    subject: 'Action required: redelivery confirmation',
    date: 'Thursday, 9:05 AM',
    targets: [
      { id: 'delivery-from', label: 'Spoofed sender', explanation: 'The sender address does not match the courier’s normal domain.', isIndicator: true },
      { id: 'delivery-replyto', label: 'Reply-To mismatch', explanation: 'Replies route to a different mailbox.', isIndicator: true },
      { id: 'delivery-tracking', label: 'Tracking link lure', explanation: 'The tracking link is the bait.', isIndicator: true },
      { id: 'delivery-fee', label: 'Extra fee request', explanation: 'Unexpected fees are suspicious.', isIndicator: true },
      { id: 'delivery-urgent', label: 'Deadline pressure', explanation: 'The message nudges you to act quickly.', isIndicator: true },
      { id: 'delivery-attachment', label: 'Attachment trap', explanation: 'The attached file is the lure.', isIndicator: true },
      { id: 'delivery-note', label: 'Delivery note', explanation: 'Routine note text.', isIndicator: false },
      { id: 'delivery-chat', label: 'Chat support button', explanation: 'Normal support action.', isIndicator: false },
    ],
    attackTypes: [
      { id: 'delivery-scam', label: 'Delivery scam', hint: 'Uses parcel tracking and redelivery pressure.' },
      { id: 'fee-phish', label: 'Fee phishing', hint: 'Tries to collect a small redelivery payment.' },
      { id: 'attachment-phish', label: 'Attachment phishing', hint: 'Adds a PDF receipt to make the note feel routine.' },
    ],
    correctAttackTypeId: 'delivery-scam',
    body: [
      { id: 'delivery-line-1', parts: [{ kind: 'text', text: 'We attempted delivery this morning and the parcel was not received. Please use the ' }, { kind: 'target', targetId: 'delivery-tracking', text: 'tracking page', emphasis: 'link' }, { kind: 'text', text: ' to confirm a new slot.' }] },
      { id: 'delivery-line-2', parts: [{ kind: 'text', text: 'A small ' }, { kind: 'target', targetId: 'delivery-fee', text: 'redelivery fee', emphasis: 'chip' }, { kind: 'text', text: ' may apply depending on the address change.' }] },
      { id: 'delivery-line-3', parts: [{ kind: 'text', text: 'If we do not hear back within ' }, { kind: 'target', targetId: 'delivery-urgent', text: '12 hours', emphasis: 'chip' }, { kind: 'text', text: ', the parcel will go back to the depot.' }] },
      { id: 'delivery-line-4', parts: [{ kind: 'text', text: 'Attachment: ' }, { kind: 'target', targetId: 'delivery-attachment', text: 'delivery_receipt.pdf', emphasis: 'chip' }, { kind: 'text', text: '.' }] },
      { id: 'delivery-line-5', parts: [{ kind: 'text', text: '— Parcel Service, ' }, { kind: 'target', targetId: 'delivery-from', text: 'Tracking Support', emphasis: 'pill' }, { kind: 'text', text: '.' }] },
    ],
  },
]

export const shuffle = <T,>(items: T[]) => [...items].sort(() => Math.random() - 0.5)

export const randomPersonaId = () => personaIds[Math.floor(Math.random() * personaIds.length)]
