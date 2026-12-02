import { createId } from './ids';
import type { Guide, GuideType, StepAction, StepChannel } from './schemas/guide';

export interface GuideTemplateMeta {
  id: 'apply' | 'renew' | 'replace' | 'install' | 'pay';
  name: string;
  description: string;
  guideType: GuideType;
}

export const GUIDE_TEMPLATES: readonly GuideTemplateMeta[] = [
  {
    id: 'apply',
    name: 'Apply for a Service / Document',
    description: 'First-time application: prepare docs, submit online/in-person, pay fee, collect.',
    guideType: 'apply',
  },
  {
    id: 'renew',
    name: 'Renew an Existing Document / Permit',
    description:
      'Renewal flow: check expiry eligibility, submit renewal, pay renewal fee, collect.',
    guideType: 'renew',
  },
  {
    id: 'replace',
    name: 'Replace a Lost or Damaged Document',
    description:
      'Replacement flow: police/GS report if needed, submit replacement, pay fee, collect.',
    guideType: 'replace',
  },
  {
    id: 'install',
    name: 'Install & Set Up a Government App',
    description: 'Digital app onboarding: download official app, verify identity, activate & use.',
    guideType: 'install',
  },
  {
    id: 'pay',
    name: 'Pay a Government Fee / Tax / Fine',
    description:
      'Payment flow: look up reference number, pay online or at bank, keep official receipt.',
    guideType: 'pay',
  },
] as const;

interface StepBlueprint {
  action: StepAction;
  channel: StepChannel;
  title: string;
  body: string;
  warnings?: string[];
  duration?: { min: string; max: string } | null;
}

const TEMPLATE_STEPS: Record<GuideTemplateMeta['id'], StepBlueprint[]> = {
  apply: [
    {
      action: 'prepare',
      channel: 'in_person',
      title: 'Gather supporting documents',
      body: 'Collect originals and clear photocopies of all required documents listed above before visiting or starting online.',
      duration: { min: 'PT15M', max: 'PT1H' },
    },
    {
      action: 'submit',
      channel: 'online',
      title: 'Submit your application',
      body: 'Fill out the official application accurately and upload or hand over your supporting documents.',
      duration: { min: 'PT15M', max: 'PT45M' },
    },
    {
      action: 'pay',
      channel: 'in_person',
      title: 'Pay the official application fee',
      body: 'Pay at the designated counter or authorized payment portal and keep the official receipt safely.',
      duration: { min: 'PT5M', max: 'PT20M' },
    },
    {
      action: 'collect',
      channel: 'in_person',
      title: 'Collect your issued document',
      body: 'Once notified via SMS or receipt date, visit the office or receive your document by registered post.',
      duration: { min: 'PT15M', max: 'PT30M' },
    },
  ],
  renew: [
    {
      action: 'verify',
      channel: 'online',
      title: 'Check your renewal eligibility and expiry date',
      body: 'Confirm your existing reference number and whether medical, inspection, or clearance checks are needed before renewal.',
      duration: { min: 'PT5M', max: 'PT15M' },
    },
    {
      action: 'submit',
      channel: 'in_person',
      title: 'Submit the renewal form with your old document',
      body: 'Bring your expiring or expired document along with valid identification.',
      duration: { min: 'PT20M', max: 'PT1H' },
    },
    {
      action: 'pay',
      channel: 'bank',
      title: 'Pay the renewal fee',
      body: 'Settle the standard renewal fee (and late surcharge if applicable) at the counter or authorized bank.',
      duration: { min: 'PT10M', max: 'PT30M' },
    },
    {
      action: 'collect',
      channel: 'in_person',
      title: 'Receive the renewed document',
      body: 'Collect the renewed card/certificate or temporary permit while waiting for postal delivery.',
      duration: { min: 'PT15M', max: 'PT45M' },
    },
  ],
  replace: [
    {
      action: 'verify',
      channel: 'in_person',
      title: 'Obtain a police complaint extract or Grama Niladhari certification',
      body: 'If lost or stolen, file a complaint at your nearest police station and request a certified extract.',
      warnings: ['Do not pay intermediaries or unofficial agents outside the office.'],
      duration: { min: 'PT30M', max: 'PT2H' },
    },
    {
      action: 'submit',
      channel: 'in_person',
      title: 'Submit the replacement application',
      body: 'Present your complaint extract, supporting identification, and certified photographs at the divisional or head office.',
      duration: { min: 'PT30M', max: 'PT1H' },
    },
    {
      action: 'pay',
      channel: 'in_person',
      title: 'Pay the duplicate/replacement fee',
      body: 'Pay the official replacement fee at the shroff counter and collect your receipt.',
      duration: { min: 'PT10M', max: 'PT25M' },
    },
    {
      action: 'collect',
      channel: 'in_person',
      title: 'Collect the replacement document',
      body: 'Check SMS status or bring your receipt on the notified collection date.',
      duration: { min: 'PT15M', max: 'PT30M' },
    },
  ],
  install: [
    {
      action: 'install',
      channel: 'app',
      title: 'Download the official app from Google Play or Apple App Store',
      body: 'Verify the publisher name matches the official Sri Lankan government agency before installing.',
      warnings: ['Never install APK files from third-party websites or messaging links.'],
      duration: { min: 'PT2M', max: 'PT5M' },
    },
    {
      action: 'verify',
      channel: 'app',
      title: 'Register with your NIC number and mobile OTP',
      body: 'Enter your National Identity Card number and confirm the one-time password sent to your registered Sri Lankan mobile number.',
      duration: { min: 'PT3M', max: 'PT10M' },
    },
    {
      action: 'prepare',
      channel: 'app',
      title: 'Set your PIN / biometric lock and test key features',
      body: 'Create a strong passcode and check your account status on the home screen.',
      duration: { min: 'PT2M', max: 'PT5M' },
    },
  ],
  pay: [
    {
      action: 'verify',
      channel: 'online',
      title: 'Confirm your reference number and exact amount due',
      body: 'Look up your assessment, invoice, or violation notice number on the official portal before making a payment.',
      duration: { min: 'PT5M', max: 'PT10M' },
    },
    {
      action: 'pay',
      channel: 'online',
      title: 'Complete the payment via official portal or authorized bank',
      body: 'Use LankaQR, GovPay, card payment, or visit an authorized bank branch with your payment slip.',
      duration: { min: 'PT5M', max: 'PT20M' },
    },
    {
      action: 'collect',
      channel: 'online',
      title: 'Save or print your official payment receipt',
      body: 'Download the PDF receipt or keep the bank-stamped slip as proof of settlement.',
      duration: { min: 'PT2M', max: 'PT5M' },
    },
  ],
};

export function createGuideFromTemplate(
  templateId: GuideTemplateMeta['id'] | 'blank',
  actorName = 'Officer',
): Guide {
  const now = new Date().toISOString();
  const today = now.slice(0, 10);
  const nextReview = new Date(Date.now() + 180 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);
  const guideId = createId('guide');

  if (templateId === 'blank') {
    const stepId = createId('step');
    return {
      schema_version: '1.0.0',
      id: guideId,
      slug: `new-guide-${guideId.slice(-6)}`,
      jurisdiction: 'LK',
      type: 'apply',
      category: 'other',
      service_name: '',
      variant: null,
      agency_ids: [],
      documents: [],
      steps: [
        {
          id: stepId,
          order: 1,
          action: 'prepare',
          channel: 'online',
          link: null,
          contact_ids: [],
          cost: null,
          duration: null,
          media: [],
          applies_when: null,
        },
      ],
      costs: [],
      processing_time: null,
      validity: null,
      related: [],
      sources: [],
      contact_ids: [],
      callouts: [],
      media: [],
      block_order: [{ kind: 'step', ref_id: stepId }],
      review_comments: [],
      locales: {
        'en-LK': {
          status: 'draft',
          title: '',
          summary: '',
          eligibility: [],
          outcome: '',
          steps: {
            [stepId]: {
              title: '',
              body: '',
              warnings: [],
            },
          },
          faqs: [],
          common_mistakes: [],
          search_terms: [],
        },
        'si-LK': {
          status: 'missing',
          title: '',
          summary: '',
          eligibility: [],
          outcome: '',
          steps: {},
          faqs: [],
          common_mistakes: [],
          search_terms: [],
        },
        'ta-LK': {
          status: 'missing',
          title: '',
          summary: '',
          eligibility: [],
          outcome: '',
          steps: {},
          faqs: [],
          common_mistakes: [],
          search_terms: [],
        },
      },
      lifecycle: {
        status: 'draft',
        version: 1,
        confidence: 'unverified',
        last_verified: today,
        next_review_due: nextReview,
        created_by: actorName,
        updated_by: actorName,
        created_at: now,
        updated_at: now,
      },
    };
  }

  const meta = GUIDE_TEMPLATES.find((t) => t.id === templateId)!;
  const blueprints = TEMPLATE_STEPS[templateId];
  const steps = blueprints.map((bp, idx) => ({
    id: createId('step'),
    order: idx + 1,
    action: bp.action,
    channel: bp.channel,
    link: null,
    contact_ids: [],
    cost: null,
    duration: bp.duration ?? null,
    media: [],
    applies_when: null,
  }));

  const localeSteps: Record<string, { title: string; body: string; warnings: string[] }> = {};
  steps.forEach((step, idx) => {
    const bp = blueprints[idx];
    localeSteps[step.id] = {
      title: bp.title,
      body: bp.body,
      warnings: bp.warnings ?? [],
    };
  });

  const faqId = createId('faq');

  return {
    schema_version: '1.0.0',
    id: guideId,
    slug: `${templateId}-guide-${guideId.slice(-6)}`,
    jurisdiction: 'LK',
    type: meta.guideType,
    category: templateId === 'install' ? 'digital-apps' : 'other',
    service_name: '',
    variant: templateId === 'replace' ? 'lost' : templateId === 'apply' ? 'first-time' : null,
    agency_ids: [],
    documents: [],
    steps,
    costs: [],
    processing_time: { min: 'P3D', max: 'P14D' },
    validity: null,
    related: [],
    sources: [],
    contact_ids: [],
    callouts: [],
    media: [],
    block_order: [
      ...steps.map((s) => ({ kind: 'step' as const, ref_id: s.id })),
      { kind: 'faq' as const, ref_id: faqId },
    ],
    review_comments: [],
    locales: {
      'en-LK': {
        status: 'draft',
        title: '',
        summary: '',
        eligibility: ['Sri Lankan citizen or eligible resident'],
        outcome: '',
        steps: localeSteps,
        faqs: [
          {
            id: faqId,
            q: 'Can someone else submit this on my behalf?',
            a: 'Check with the issuing office whether an authorization letter is accepted.',
          },
        ],
        common_mistakes: [],
        search_terms: [],
      },
      'si-LK': {
        status: 'missing',
        title: '',
        summary: '',
        eligibility: [],
        outcome: '',
        steps: {},
        faqs: [],
        common_mistakes: [],
        search_terms: [],
      },
      'ta-LK': {
        status: 'missing',
        title: '',
        summary: '',
        eligibility: [],
        outcome: '',
        steps: {},
        faqs: [],
        common_mistakes: [],
        search_terms: [],
      },
    },
    lifecycle: {
      status: 'draft',
      version: 1,
      confidence: 'unverified',
      last_verified: today,
      next_review_due: nextReview,
      created_by: actorName,
      updated_by: actorName,
      created_at: now,
      updated_at: now,
    },
  };
}
