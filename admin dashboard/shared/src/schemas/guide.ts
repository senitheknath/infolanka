import { z } from 'zod';
import { isSafeHttpUrl, isValidIsoDuration } from '../parsers';
import { DateOnlySchema } from './entities';

export const GuideTypeSchema = z.enum([
  'apply',
  'renew',
  'replace',
  'install',
  'register',
  'pay',
  'check',
  'report',
  'other',
]);
export type GuideType = z.infer<typeof GuideTypeSchema>;

export const GuideCategorySchema = z.enum([
  'identity',
  'tax',
  'transport',
  'health',
  'education',
  'business',
  'utilities',
  'digital-apps',
  'other',
]);
export type GuideCategory = z.infer<typeof GuideCategorySchema>;

export const GuideVariantSchema = z
  .enum(['first-time', 'lost', 'damaged', 'correction'])
  .nullable();
export type GuideVariant = z.infer<typeof GuideVariantSchema>;

export const StepActionSchema = z.enum([
  'prepare',
  'submit',
  'visit',
  'pay',
  'wait',
  'collect',
  'install',
  'call',
  'verify',
]);
export type StepAction = z.infer<typeof StepActionSchema>;

export const StepChannelSchema = z.enum([
  'online',
  'in_person',
  'app',
  'phone',
  'post',
  'bank',
  'third_party',
]);
export type StepChannel = z.infer<typeof StepChannelSchema>;

export const DocumentRequirementSchema = z.enum(['required', 'optional', 'conditional']);
export type DocumentRequirement = z.infer<typeof DocumentRequirementSchema>;

export const CostTypeSchema = z.enum(['fee', 'fine', 'deposit', 'optional']);
export type CostType = z.infer<typeof CostTypeSchema>;

export const RelatedRelationSchema = z.enum([
  'prerequisite',
  'next_step',
  'alternative',
  'see_also',
]);
export type RelatedRelation = z.infer<typeof RelatedRelationSchema>;

export const LocaleCodeSchema = z.enum(['en-LK', 'si-LK', 'ta-LK']);
export type LocaleCode = z.infer<typeof LocaleCodeSchema>;

export const LocaleStatusSchema = z.enum(['published', 'in_review', 'draft', 'missing']);
export type LocaleStatus = z.infer<typeof LocaleStatusSchema>;

export const LifecycleStatusSchema = z.enum([
  'draft',
  'in_review',
  'approved',
  'published',
  'deprecated',
]);
export type LifecycleStatus = z.infer<typeof LifecycleStatusSchema>;

export const ConfidenceSchema = z.enum(['official_confirmed', 'secondary_source', 'unverified']);
export type ConfidenceLevel = z.infer<typeof ConfidenceSchema>;

export const UserRoleSchema = z.enum(['author', 'reviewer', 'publisher', 'admin', 'super_admin']);
export type UserRole = z.infer<typeof UserRoleSchema>;

export const MoneyAmountSchema = z.object({
  amount: z.string().regex(/^\d+\.\d{2}$/, 'Amount must be formatted like 1000.00'),
  currency: z.literal('LKR').default('LKR'),
});

export const IsoDurationStringSchema = z
  .string()
  .refine((v) => isValidIsoDuration(v), 'Must be a valid ISO 8601 duration (e.g. P14D, PT30M)');

export const DurationRangeSchema = z.object({
  min: IsoDurationStringSchema,
  max: IsoDurationStringSchema,
});

export const StepLinkSchema = z.object({
  url: z
    .string()
    .trim()
    .refine((v) => isSafeHttpUrl(v), 'Must be a valid http(s) URL'),
  kind: z.enum(['official', 'portal', 'app_store', 'form', 'other']).default('official'),
});

export const StepMediaItemSchema = z.object({
  asset: z
    .string()
    .trim()
    .regex(/^media\/[a-z0-9._-]+$/, 'Media asset must be a sanitized path inside media/'),
  decorative: z.boolean().default(false),
  alt: z
    .object({
      'en-LK': z.string().optional(),
      'si-LK': z.string().optional(),
      'ta-LK': z.string().optional(),
    })
    .optional(),
});

export const StepSchema = z.object({
  id: z.string().regex(/^st_[a-z0-9_-]+$/, 'Step ID must start with st_'),
  order: z.number().int().min(1),
  action: StepActionSchema,
  channel: StepChannelSchema,
  link: StepLinkSchema.nullable().default(null),
  contact_ids: z.array(z.string().regex(/^ct_[a-z0-9_-]+$/)).default([]),
  cost: MoneyAmountSchema.nullable().default(null),
  duration: DurationRangeSchema.nullable().default(null),
  media: z.array(StepMediaItemSchema).default([]),
  applies_when: z.string().nullable().default(null),
});
export type GuideStep = z.infer<typeof StepSchema>;

export const GuideDocumentRefSchema = z.object({
  document_id: z.string().regex(/^doc_[a-z0-9_-]+$/),
  requirement: DocumentRequirementSchema.default('required'),
  note_key: z.string().nullable().default(null),
});
export type GuideDocumentRef = z.infer<typeof GuideDocumentRefSchema>;

export const GuideCostSchema = z.object({
  id: z.string().regex(/^cost_[a-z0-9_-]+$/),
  type: CostTypeSchema.default('fee'),
  amount: z.string().regex(/^\d+\.\d{2}$/, 'Amount must be formatted like 1000.00'),
  currency: z.literal('LKR').default('LKR'),
  valid_from: DateOnlySchema,
  valid_to: DateOnlySchema.nullable().default(null),
});
export type GuideCost = z.infer<typeof GuideCostSchema>;

export const RelatedGuideRefSchema = z.object({
  guide_id: z.string().regex(/^gd_[a-z0-9_-]+$/),
  relation: RelatedRelationSchema.default('see_also'),
});

export const CalloutBlockSchema = z.object({
  id: z.string().regex(/^cal_[a-z0-9_-]+$/),
  kind: z.enum(['warning', 'tip', 'info']).default('warning'),
});
export type CalloutBlock = z.infer<typeof CalloutBlockSchema>;

export const GuideMediaBlockSchema = z.object({
  id: z.string().regex(/^med_[a-z0-9_-]+$/),
  asset: z
    .string()
    .trim()
    .refine(
      (v) => v === '' || /^media\/[a-z0-9._-]+$/.test(v),
      'Media asset must be inside media/',
    ),
  decorative: z.boolean().default(false),
});
export type GuideMediaBlock = z.infer<typeof GuideMediaBlockSchema>;

export const LocaleStepContentSchema = z.object({
  title: z.string().default(''),
  body: z.string().default(''),
  warnings: z.array(z.string()).default([]),
});

export const LocaleFaqItemSchema = z.object({
  id: z.string().optional(),
  q: z.string().default(''),
  a: z.string().default(''),
});

export const LocaleCalloutContentSchema = z.object({
  title: z.string().default(''),
  body: z.string().default(''),
});

export const LocaleGuideContentSchema = z.object({
  status: LocaleStatusSchema.default('missing'),
  title: z.string().default(''),
  summary: z.string().default(''),
  eligibility: z.array(z.string()).default([]),
  outcome: z.string().default(''),
  steps: z.record(z.string(), LocaleStepContentSchema).default({}),
  faqs: z.array(LocaleFaqItemSchema).default([]),
  common_mistakes: z.array(z.string()).default([]),
  search_terms: z.array(z.string()).default([]),
  callouts: z.record(z.string(), LocaleCalloutContentSchema).optional(),
  cost_notes: z.record(z.string(), z.string()).optional(),
  media_alts: z.record(z.string(), z.string()).optional(),
});
export type LocaleGuideContent = z.infer<typeof LocaleGuideContentSchema>;

export const BlockKindSchema = z.enum([
  'step',
  'faq',
  'callout',
  'contact',
  'document',
  'fee',
  'media',
]);
export type BlockKind = z.infer<typeof BlockKindSchema>;

export const BlockOrderItemSchema = z.object({
  kind: BlockKindSchema,
  ref_id: z.string().min(1),
});
export type BlockOrderItem = z.infer<typeof BlockOrderItemSchema>;

export const ReviewCommentSchema = z.object({
  id: z.string().min(1),
  block_id: z.string().min(1),
  block_label: z.string().default(''),
  author: z.string().min(1),
  role: UserRoleSchema,
  body: z.string().trim().min(1),
  resolved: z.boolean().default(false),
  created_at: z.string(),
});
export type ReviewComment = z.infer<typeof ReviewCommentSchema>;

export const LifecycleSchema = z.object({
  status: LifecycleStatusSchema.default('draft'),
  version: z.number().int().min(1).default(1),
  confidence: ConfidenceSchema.default('unverified'),
  last_verified: DateOnlySchema.or(z.literal('')).default(''),
  next_review_due: DateOnlySchema.or(z.literal('')).default(''),
  created_by: z.string().default(''),
  updated_by: z.string().default(''),
  created_at: z.string().default(''),
  updated_at: z.string().default(''),
  first_published_at: z.string().optional(),
  approved_by: z.string().optional(),
  submitted_by: z.string().optional(),
});

export const GuideSchema = z.object({
  schema_version: z.literal('1.0.0').default('1.0.0'),
  id: z.string().regex(/^gd_[a-z0-9_-]+$/, 'Guide ID must start with gd_'),
  slug: z
    .string()
    .regex(
      /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
      'Slug may only contain lowercase letters, numbers, and hyphens',
    ),
  jurisdiction: z.literal('LK').default('LK'),
  type: GuideTypeSchema,
  category: GuideCategorySchema,
  service_name: z.string().trim().default(''),
  variant: GuideVariantSchema.default(null),
  agency_ids: z.array(z.string().regex(/^ag_[a-z0-9_-]+$/)).default([]),
  documents: z.array(GuideDocumentRefSchema).default([]),
  steps: z.array(StepSchema).default([]),
  costs: z.array(GuideCostSchema).default([]),
  processing_time: DurationRangeSchema.nullable().default(null),
  validity: z.object({ duration: IsoDurationStringSchema }).nullable().default(null),
  related: z.array(RelatedGuideRefSchema).default([]),
  sources: z.array(z.string().regex(/^src_[a-z0-9_-]+$/)).default([]),
  contact_ids: z.array(z.string().regex(/^ct_[a-z0-9_-]+$/)).optional(),
  callouts: z.array(CalloutBlockSchema).optional(),
  media: z.array(GuideMediaBlockSchema).optional(),
  block_order: z.array(BlockOrderItemSchema).optional(),
  review_comments: z.array(ReviewCommentSchema).optional(),
  locales: z.object({
    'en-LK': LocaleGuideContentSchema,
    'si-LK': LocaleGuideContentSchema,
    'ta-LK': LocaleGuideContentSchema,
  }),
  lifecycle: LifecycleSchema,
});

export type Guide = z.infer<typeof GuideSchema>;

export const GuideIndexItemSchema = z.object({
  id: z.string(),
  slug: z.string(),
  title: z.string(),
  status: LifecycleStatusSchema,
  category: GuideCategorySchema,
  type: GuideTypeSchema.optional(),
  service_name: z.string().optional(),
  updated_at: z.string(),
  next_review_due: z.string().optional(),
  confidence: ConfidenceSchema.optional(),
  locale_statuses: z
    .object({
      'en-LK': LocaleStatusSchema,
      'si-LK': LocaleStatusSchema,
      'ta-LK': LocaleStatusSchema,
    })
    .optional(),
});

export type GuideIndexItem = z.infer<typeof GuideIndexItemSchema>;
