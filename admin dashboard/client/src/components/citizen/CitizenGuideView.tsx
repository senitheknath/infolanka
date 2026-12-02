import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Building2,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Clock,
  Copy,
  ExternalLink,
  FileCheck2,
  Globe,
  HelpCircle,
  Info,
  Landmark,
  Link2,
  Mail,
  MapPin,
  Phone,
  Search,
  ShieldCheck,
  Smartphone,
  Wallet,
} from 'lucide-react';
import {
  formatCurrency,
  formatDurationRange,
  formatIsoDuration,
  isSafeHttpUrl,
  type Agency,
  type Contact,
  type Guide,
  type GuideIndexItem,
  type LocaleCode,
  type RequiredDocument,
  type SourceRef,
  type StepChannel,
} from '@shared/index';
import { MarkdownView } from '../../utils/MarkdownView';
import { BrandLogo } from '../common/BrandLogo';

export type CitizenPreviewMode = 'guide' | 'search_card' | 'home_preview';

export interface CitizenGuideViewProps {
  guide: Guide;
  locale: LocaleCode;
  contacts: Contact[];
  agencies: Agency[];
  documents: RequiredDocument[];
  sources: SourceRef[];
  relatedGuides?: GuideIndexItem[];
  previewMode?: CitizenPreviewMode;
  interactionMode?: 'edit' | 'citizen';
  activeBlockId?: string | null;
  onSelectBlock?: (blockId: string) => void;
  onLocaleChange?: (locale: LocaleCode) => void;
}

const UI_COPY: Record<
  LocaleCode,
  {
    verified: string;
    unverifiedWarning: string;
    outdatedWarning: string;
    infoOnlyNotice: string;
    estCost: string;
    estTime: string;
    validity: string;
    whoCanApply: string;
    outcome: string;
    requiredDocs: string;
    progressLabel: string;
    stepsTitle: string;
    markDone: string;
    completed: string;
    openOfficial: string;
    feesTitle: string;
    contactsTitle: string;
    faqTitle: string;
    relatedTitle: string;
    sourcesTitle: string;
    callNow: string;
    copy: string;
    copied: string;
    free: string;
    enFallback: string;
  }
> = {
  'en-LK': {
    verified: 'Last verified',
    unverifiedWarning: 'Draft information — pending official verification.',
    outdatedWarning:
      'Notice: This guide is past its scheduled review date. Verify with the agency.',
    infoOnlyNotice:
      'Information-only guide · Confirm current fees and forms with the official agency.',
    estCost: 'Estimated fee',
    estTime: 'Processing time',
    validity: 'Validity',
    whoCanApply: 'Who can apply',
    outcome: 'What you receive',
    requiredDocs: 'Required Documents Checklist',
    progressLabel: 'Your progress',
    stepsTitle: 'Step-by-step instructions',
    markDone: 'Mark step as done',
    completed: 'Completed',
    openOfficial: 'Open official site',
    feesTitle: 'Official Fees & Charges',
    contactsTitle: 'Offices & Helplines',
    faqTitle: 'Frequently Asked Questions',
    relatedTitle: 'Related Guides',
    sourcesTitle: 'Official Sources',
    callNow: 'Call',
    copy: 'Copy',
    copied: 'Copied',
    free: 'Free',
    enFallback: 'EN fallback',
  },
  'si-LK': {
    verified: 'අවසන් වරට තහවුරු කළේ',
    unverifiedWarning: 'කෙටුම්පත් තොරතුරු — නිල තහවුරු කිරීම අපේක්ෂිතය.',
    outdatedWarning: 'දැනුම්දීම: මෙම මාර්ගෝපදේශයේ සමාලෝචන දිනය ඉක්මවා ඇත.',
    infoOnlyNotice: 'තොරතුරු මාර්ගෝපදේශයක් පමණි · නිල ආයතනය සමඟ ගාස්තු තහවුරු කර ගන්න.',
    estCost: 'ඇස්තමේන්තු ගාස්තුව',
    estTime: 'ගතවන කාලය',
    validity: 'වලංගු කාලය',
    whoCanApply: 'අයදුම් කළ හැක්කේ කාටද',
    outcome: 'ඔබට ලැබෙන දේ',
    requiredDocs: 'අවශ්‍ය ලේඛන ලැයිස්තුව',
    progressLabel: 'ඔබේ ප්‍රගතිය',
    stepsTitle: 'පියවරෙන් පියවර උපදෙස්',
    markDone: 'පියවර අවසන් ලෙස සලකුණු කරන්න',
    completed: 'සම්පූර්ණයි',
    openOfficial: 'නිල වෙබ් අඩවියට යන්න',
    feesTitle: 'නිල ගාස්තු',
    contactsTitle: 'කාර්යාල සහ උපකාරක අංක',
    faqTitle: 'නිතර අසන ප්‍රශ්න',
    relatedTitle: 'අදාළ මාර්ගෝපදේශ',
    sourcesTitle: 'නිල මූලාශ්‍ර',
    callNow: 'අමතන්න',
    copy: 'පිටපත් කරන්න',
    copied: 'පිටපත් විය',
    free: 'නොමිලේ',
    enFallback: 'EN fallback',
  },
  'ta-LK': {
    verified: 'கடைசியாக சரிபார்க்கப்பட்டது',
    unverifiedWarning: 'வரைவுத் தகவல் — அதிகாரப்பூர்வ உறுதிப்படுத்தல் நிலுவையில் உள்ளது.',
    outdatedWarning: 'கவனம்: இந்த வழிகாட்டியின் மதிப்பாய்வு தேதி கடந்துவிட்டது.',
    infoOnlyNotice: 'தகவல் வழிகாட்டி மட்டுமே · அதிகாரப்பூர்வ நிறுவனத்துடன் கட்டணங்களை உறுதிப்படுத்தவும்.',
    estCost: 'மதிப்பிடப்பட்ட கட்டணம்',
    estTime: 'செயலாக்க நேரம்',
    validity: 'செல்லுபடியாகும் காலம்',
    whoCanApply: 'யார் விண்ணப்பிக்கலாம்',
    outcome: 'நீங்கள் பெறுவது',
    requiredDocs: 'தேவையான ஆவணங்கள் பட்டியல்',
    progressLabel: 'உங்கள் முன்னேற்றம்',
    stepsTitle: 'படிப்படியான வழிமுறைகள்',
    markDone: 'முடிந்ததாக குறிக்கவும்',
    completed: 'முடிந்தது',
    openOfficial: 'அதிகாரப்பூர்வ தளம்',
    feesTitle: 'அதிகாரப்பூர்வ கட்டணங்கள்',
    contactsTitle: 'அலுவலகங்கள் & உதவி எண்கள்',
    faqTitle: 'அடிக்கடி கேட்கப்படும் கேள்விகள்',
    relatedTitle: 'தொடர்புடைய வழிகாட்டிகள்',
    sourcesTitle: 'அதிகாரப்பூர்வ ஆதாரங்கள்',
    callNow: 'அழைக்க',
    copy: 'நகலெடு',
    copied: 'நகலெடுக்கப்பட்டது',
    free: 'இலவசம்',
    enFallback: 'EN fallback',
  },
};

function ChannelIcon({ channel }: { channel: StepChannel }) {
  const cls = 'h-4 w-4 shrink-0';
  switch (channel) {
    case 'online':
      return <Globe className={cls} strokeWidth={1.8} />;
    case 'in_person':
      return <MapPin className={cls} strokeWidth={1.8} />;
    case 'app':
      return <Smartphone className={cls} strokeWidth={1.8} />;
    case 'phone':
      return <Phone className={cls} strokeWidth={1.8} />;
    case 'bank':
      return <Landmark className={cls} strokeWidth={1.8} />;
    case 'post':
      return <Mail className={cls} strokeWidth={1.8} />;
    default:
      return <ExternalLink className={cls} strokeWidth={1.8} />;
  }
}

function shortLang(locale: LocaleCode): 'en' | 'si' | 'ta' {
  return locale === 'si-LK' ? 'si' : locale === 'ta-LK' ? 'ta' : 'en';
}

function pickLocalized(
  obj: { en: string; si: string; ta: string } | undefined,
  locale: LocaleCode,
): { text: string; isFallback: boolean } {
  if (!obj) return { text: '', isFallback: false };
  const key = shortLang(locale);
  const direct = obj[key]?.trim();
  if (direct) return { text: direct, isFallback: false };
  return { text: obj.en || '', isFallback: locale !== 'en-LK' && Boolean(obj.en) };
}

function FallbackBadge({ show, label }: { show: boolean; label: string }) {
  if (!show) return null;
  return (
    <span className="ml-1.5 inline-flex items-center rounded-full bg-[var(--color-semantic-warning-soft)] px-1.5 py-0.5 text-[10px] font-semibold text-[var(--color-semantic-warning)]">
      {label}
    </span>
  );
}

export function CitizenGuideView({
  guide,
  locale,
  contacts,
  agencies,
  documents,
  sources,
  relatedGuides = [],
  previewMode = 'guide',
  interactionMode = 'edit',
  activeBlockId,
  onSelectBlock,
}: CitizenGuideViewProps) {
  const [checkedDocs, setCheckedDocs] = useState<Record<string, boolean>>({});
  const [completedSteps, setCompletedSteps] = useState<Record<string, boolean>>({});
  const [expandedSteps, setExpandedSteps] = useState<Record<string, boolean>>({});
  const [openFaqs, setOpenFaqs] = useState<Record<number, boolean>>({ 0: true });
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const ui = UI_COPY[locale];
  const enLoc = guide.locales['en-LK'];
  const curLoc = guide.locales[locale];
  const langClass = locale === 'si-LK' ? 'lang-si' : locale === 'ta-LK' ? 'lang-ta' : '';

  const pickField = (curVal: string | undefined, enVal: string | undefined) => {
    const trimmed = (curVal ?? '').trim();
    if (trimmed) return { text: trimmed, isFallback: false };
    return {
      text: (enVal ?? '').trim(),
      isFallback: locale !== 'en-LK' && Boolean((enVal ?? '').trim()),
    };
  };

  const titleRes = pickField(curLoc.title, enLoc.title);
  const summaryRes = pickField(curLoc.summary, enLoc.summary);
  const outcomeRes = pickField(curLoc.outcome, enLoc.outcome);
  const eligibilityList =
    curLoc.eligibility.length > 0
      ? { items: curLoc.eligibility, isFallback: false }
      : {
          items: enLoc.eligibility,
          isFallback: locale !== 'en-LK' && enLoc.eligibility.length > 0,
        };

  const contactById = useMemo(() => new Map(contacts.map((c) => [c.id, c])), [contacts]);
  const agencyById = useMemo(() => new Map(agencies.map((a) => [a.id, a])), [agencies]);
  const docById = useMemo(() => new Map(documents.map((d) => [d.id, d])), [documents]);
  const sourceById = useMemo(() => new Map(sources.map((s) => [s.id, s])), [sources]);

  const sortedSteps = useMemo(
    () => [...guide.steps].sort((a, b) => a.order - b.order),
    [guide.steps],
  );

  const today = new Date().toISOString().slice(0, 10);
  const isPastReview = Boolean(
    guide.lifecycle.next_review_due && guide.lifecycle.next_review_due < today,
  );

  const totalCostSummary = useMemo(() => {
    if (guide.costs.length > 0) {
      const nums = guide.costs.map((c) => Number(c.amount)).filter(Number.isFinite);
      const min = Math.min(...nums);
      const max = Math.max(...nums);
      if (max === 0) return ui.free;
      if (min === max) return formatCurrency(max, 'LKR', locale);
      return `${formatCurrency(min, 'LKR', locale)} – ${formatCurrency(max, 'LKR', locale)}`;
    }
    const stepCosts = guide.steps
      .map((s) => (s.cost ? Number(s.cost.amount) : null))
      .filter((v): v is number => v !== null && Number.isFinite(v));
    if (stepCosts.length > 0) {
      const sum = stepCosts.reduce((a, b) => a + b, 0);
      return sum === 0 ? ui.free : formatCurrency(sum, 'LKR', locale);
    }
    return ui.free;
  }, [guide.costs, guide.steps, locale, ui.free]);

  const handleBlockClick = (blockId: string, e?: React.MouseEvent) => {
    if (interactionMode === 'edit' && onSelectBlock) {
      e?.stopPropagation();
      onSelectBlock(blockId);
    }
  };

  const highlightRing = (blockId: string) =>
    interactionMode === 'edit' && activeBlockId === blockId
      ? 'ring-2 ring-[var(--color-action-primary)] ring-offset-2'
      : '';

  const copyValue = async (id: string, value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedId(id);
      window.setTimeout(() => setCopiedId((prev) => (prev === id ? null : prev)), 2000);
    } catch {
      // ignore clipboard denial
    }
  };

  const doneCount = sortedSteps.filter((s) => completedSteps[s.id]).length;
  const progressPct =
    sortedSteps.length > 0 ? Math.round((doneCount / sortedSteps.length) * 100) : 0;

  // Search Result Card Mode
  if (previewMode === 'search_card') {
    const primaryAgency = guide.agency_ids[0] ? agencyById.get(guide.agency_ids[0]) : undefined;
    const agencyName = pickLocalized(primaryAgency?.name, locale);

    return (
      <div className={`space-y-4 p-4 ${langClass}`} lang={locale}>
        <div className="text-xs font-semibold uppercase tracking-wide text-[var(--color-text-muted)]">
          Citizen Search Result Card Preview
        </div>
        <article className="rounded-[16px] border border-[var(--color-border-subtle)] bg-[var(--color-bg-surface)] p-4 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="inline-flex items-center rounded-full bg-[var(--color-action-primary-soft)] px-2.5 py-0.5 text-xs font-semibold capitalize text-[var(--color-action-primary)]">
              {guide.category.replace('-', ' ')}
            </span>
            <span className="text-xs text-[var(--color-text-muted)]">
              {sortedSteps.length} steps
            </span>
          </div>

          <h3 className="mt-2 text-lg font-bold text-[var(--color-text-primary)]">
            {titleRes.text || 'Untitled Guide'}
            <FallbackBadge show={titleRes.isFallback} label={ui.enFallback} />
          </h3>

          {agencyName.text && (
            <p className="mt-0.5 text-xs font-medium text-[var(--color-text-link)]">
              {agencyName.text}
              <FallbackBadge show={agencyName.isFallback} label={ui.enFallback} />
            </p>
          )}

          <p className="mt-2 line-clamp-3 text-sm text-[var(--color-text-secondary)]">
            {summaryRes.text || 'Add a concise summary for citizens...'}
            <FallbackBadge show={summaryRes.isFallback} label={ui.enFallback} />
          </p>

          <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-[var(--color-border-subtle)] pt-3 text-xs text-[var(--color-text-secondary)]">
            <span className="inline-flex items-center gap-1 rounded-full bg-[var(--color-bg-surface-subtle)] px-2.5 py-1 font-medium">
              <Wallet
                className="h-3.5 w-3.5 text-[var(--color-action-primary)]"
                strokeWidth={1.8}
              />
              {totalCostSummary}
            </span>
            {guide.processing_time && (
              <span className="inline-flex items-center gap-1 rounded-full bg-[var(--color-bg-surface-subtle)] px-2.5 py-1 font-medium">
                <Clock
                  className="h-3.5 w-3.5 text-[var(--color-action-primary)]"
                  strokeWidth={1.8}
                />
                {formatDurationRange(guide.processing_time, locale)}
              </span>
            )}
            {guide.lifecycle.last_verified && (
              <span className="ml-auto text-[11px] text-[var(--color-text-muted)]">
                {ui.verified}: {guide.lifecycle.last_verified}
              </span>
            )}
          </div>
        </article>
      </div>
    );
  }

  // Home Category Mini-Preview Mode
  if (previewMode === 'home_preview') {
    return (
      <div className={`min-h-full bg-[var(--color-bg-canvas)] ${langClass}`} lang={locale}>
        <div className="brand-header-gradient rounded-b-[24px] px-4 pt-5 pb-6 text-white">
          <div className="flex items-center gap-2.5">
            <BrandLogo size={32} />
            <div>
              <div className="text-sm font-bold">Sri Lanka Info Center</div>
              <div className="text-[11px] text-white/85">Official Service Guides</div>
            </div>
          </div>
          <div className="mt-4 flex items-center gap-2 rounded-[12px] bg-white px-3 py-2.5 text-sm text-[var(--color-text-muted)] shadow-sm">
            <Search className="h-4 w-4 text-[var(--color-action-primary)]" strokeWidth={1.8} />
            <span>Search e.g. NIC, Passport, TIN...</span>
          </div>
        </div>

        <div className="space-y-4 p-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold capitalize text-[var(--color-text-primary)]">
              {guide.category.replace('-', ' ')} Services
            </h3>
            <span className="text-xs font-semibold text-[var(--color-text-link)]">View all</span>
          </div>

          <div className="rounded-[16px] border border-[var(--color-action-primary)] bg-[var(--color-bg-surface)] p-4 shadow-sm">
            <div className="flex items-start justify-between gap-2">
              <div>
                <span className="text-[11px] font-semibold uppercase tracking-wide text-[var(--color-action-primary)]">
                  {guide.type}
                </span>
                <h4 className="mt-0.5 text-base font-bold text-[var(--color-text-primary)]">
                  {titleRes.text || 'Untitled Guide'}
                  <FallbackBadge show={titleRes.isFallback} label={ui.enFallback} />
                </h4>
              </div>
              <ChevronRight className="h-5 w-5 shrink-0 text-[var(--color-text-muted)]" />
            </div>
            <p className="mt-1.5 line-clamp-2 text-xs text-[var(--color-text-secondary)]">
              {summaryRes.text}
            </p>
            <div className="mt-3 flex flex-wrap gap-2 text-[11px] text-[var(--color-text-muted)]">
              <span>{sortedSteps.length} steps</span>
              <span>·</span>
              <span>{totalCostSummary}</span>
              {guide.processing_time && (
                <>
                  <span>·</span>
                  <span>{formatDurationRange(guide.processing_time, locale)}</span>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  }

  const guideContacts = (guide.contact_ids ?? [])
    .map((id) => contactById.get(id))
    .filter((c): c is Contact => Boolean(c));

  const faqs =
    curLoc.faqs.length > 0
      ? { items: curLoc.faqs, isFallback: false }
      : { items: enLoc.faqs, isFallback: locale !== 'en-LK' && enLoc.faqs.length > 0 };

  // Full Interactive Guide Page Mode
  return (
    <div className={`min-h-full bg-[var(--color-bg-canvas)] pb-8 ${langClass}`} lang={locale}>
      {/* Hero Header */}
      <div className="brand-header-gradient px-4 pt-5 pb-6 text-white">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <BrandLogo size={28} />
            <span className="text-xs font-semibold text-white/90">
              Sri Lanka Information Center
            </span>
          </div>
          <span className="rounded-full bg-white/20 px-2.5 py-0.5 text-[11px] font-semibold capitalize">
            {guide.category.replace('-', ' ')}
          </span>
        </div>

        <h1 className="mt-3 text-xl font-bold leading-snug">
          {titleRes.text || 'Untitled Citizen Guide'}
          <FallbackBadge show={titleRes.isFallback} label={ui.enFallback} />
        </h1>

        {guide.agency_ids.length > 0 && (
          <div className="mt-1.5 flex flex-wrap gap-1.5">
            {guide.agency_ids.map((agId) => {
              const ag = agencyById.get(agId);
              if (!ag) return null;
              const nm = pickLocalized(ag.name, locale);
              return (
                <span
                  key={agId}
                  className="inline-flex items-center gap-1 rounded-full bg-white/15 px-2.5 py-0.5 text-[11px] font-medium text-white"
                >
                  <Building2 className="h-3 w-3" strokeWidth={1.8} />
                  {nm.text}
                </span>
              );
            })}
          </div>
        )}

        <p className="mt-2.5 text-sm leading-relaxed text-white/95">
          {summaryRes.text || 'Summary for citizens will appear here as you type.'}
          <FallbackBadge show={summaryRes.isFallback} label={ui.enFallback} />
        </p>

        {/* Quick chips */}
        <div className="mt-4 grid grid-cols-2 gap-2">
          <div className="rounded-[12px] bg-white/15 px-3 py-2 backdrop-blur-xs">
            <div className="text-[10px] font-medium uppercase tracking-wide text-white/80">
              {ui.estCost}
            </div>
            <div className="mt-0.5 text-xs font-bold">{totalCostSummary}</div>
          </div>
          <div className="rounded-[12px] bg-white/15 px-3 py-2 backdrop-blur-xs">
            <div className="text-[10px] font-medium uppercase tracking-wide text-white/80">
              {ui.estTime}
            </div>
            <div className="mt-0.5 text-xs font-bold">
              {guide.processing_time
                ? formatDurationRange(guide.processing_time, locale)
                : 'Varies'}
            </div>
          </div>
        </div>
      </div>

      <div className="space-y-4 px-4 pt-4">
        {/* Verification & Outdated Banners */}
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-[12px] border border-[var(--color-border-subtle)] bg-[var(--color-bg-surface)] px-3.5 py-2.5 text-xs">
          <span className="inline-flex items-center gap-1.5 font-medium text-[var(--color-semantic-success)]">
            <ShieldCheck className="h-4 w-4" strokeWidth={1.8} />
            {ui.verified}: {guide.lifecycle.last_verified || 'Not set'}
          </span>
          {guide.validity && (
            <span className="text-[var(--color-text-secondary)]">
              {ui.validity}: <strong>{formatIsoDuration(guide.validity.duration, locale)}</strong>
            </span>
          )}
        </div>

        {isPastReview && (
          <div className="flex items-start gap-2 rounded-[12px] border border-[var(--color-semantic-warning)] bg-[var(--color-semantic-warning-soft)] p-3 text-xs text-[var(--color-semantic-warning)]">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" strokeWidth={1.8} />
            <span className="font-semibold">{ui.outdatedWarning}</span>
          </div>
        )}

        {guide.lifecycle.confidence === 'unverified' && (
          <div className="flex items-start gap-2 rounded-[12px] bg-[var(--color-bg-surface-subtle)] p-3 text-xs text-[var(--color-text-secondary)]">
            <Info
              className="mt-0.5 h-4 w-4 shrink-0 text-[var(--color-action-primary)]"
              strokeWidth={1.8}
            />
            <span>{ui.unverifiedWarning}</span>
          </div>
        )}

        <p className="text-[11px] text-[var(--color-text-muted)]">{ui.infoOnlyNotice}</p>

        {/* Standalone Warning / Tip Callouts */}
        {(guide.callouts ?? []).map((cal) => {
          const curCal = curLoc.callouts?.[cal.id];
          const enCal = enLoc.callouts?.[cal.id];
          const cTitle = pickField(curCal?.title, enCal?.title);
          const cBody = pickField(curCal?.body, enCal?.body);
          const isWarn = cal.kind === 'warning';
          return (
            <div
              key={cal.id}
              onClick={(e) => handleBlockClick(cal.id, e)}
              className={`rounded-[12px] border p-3.5 transition-shadow ${
                interactionMode === 'edit' ? 'cursor-pointer' : ''
              } ${highlightRing(cal.id)} ${
                isWarn
                  ? 'border-[var(--color-semantic-warning)] bg-[var(--color-semantic-warning-soft)]'
                  : 'border-[var(--color-action-primary)] bg-[var(--color-action-primary-soft)]'
              }`}
            >
              <div className="flex items-start gap-2.5">
                {isWarn ? (
                  <AlertTriangle
                    className="mt-0.5 h-4 w-4 shrink-0 text-[var(--color-semantic-warning)]"
                    strokeWidth={1.8}
                  />
                ) : (
                  <Info
                    className="mt-0.5 h-4 w-4 shrink-0 text-[var(--color-action-primary)]"
                    strokeWidth={1.8}
                  />
                )}
                <div className="min-w-0 flex-1 text-xs">
                  {cTitle.text && (
                    <div className="font-bold text-[var(--color-text-primary)]">
                      {cTitle.text}
                      <FallbackBadge show={cTitle.isFallback} label={ui.enFallback} />
                    </div>
                  )}
                  <div className="mt-0.5 text-[var(--color-text-primary)]">
                    <MarkdownView markdown={cBody.text} />
                  </div>
                </div>
              </div>
            </div>
          );
        })}

        {/* Standalone Media Gallery */}
        {(guide.media ?? []).length > 0 && (
          <div className="space-y-3">
            {(guide.media ?? []).map((m) => {
              const altText =
                curLoc.media_alts?.[m.id] ||
                enLoc.media_alts?.[m.id] ||
                curLoc.media_alts?.[m.asset] ||
                enLoc.media_alts?.[m.asset] ||
                '';
              return (
                <figure
                  key={m.id}
                  onClick={(e) => handleBlockClick(m.id, e)}
                  className={`overflow-hidden rounded-[12px] border border-[var(--color-border-subtle)] bg-[var(--color-bg-surface)] ${
                    interactionMode === 'edit' ? 'cursor-pointer' : ''
                  } ${highlightRing(m.id)}`}
                >
                  <img
                    src={`/${m.asset}`}
                    alt={m.decorative ? '' : altText || 'Guide visual reference'}
                    className="max-h-64 w-full object-contain bg-[var(--color-bg-surface-subtle)]"
                  />
                  {!m.decorative && altText && (
                    <figcaption className="px-3 py-2 text-xs text-[var(--color-text-secondary)]">
                      {altText}
                    </figcaption>
                  )}
                </figure>
              );
            })}
          </div>
        )}

        {/* Who can apply & Outcome */}
        {(eligibilityList.items.length > 0 || outcomeRes.text) && (
          <section className="rounded-[12px] border border-[var(--color-border-subtle)] bg-[var(--color-bg-surface)] p-4">
            {eligibilityList.items.length > 0 && (
              <div>
                <h2 className="text-sm font-bold text-[var(--color-text-primary)]">
                  {ui.whoCanApply}
                  <FallbackBadge show={eligibilityList.isFallback} label={ui.enFallback} />
                </h2>
                <ul className="mt-2 space-y-1.5 text-sm text-[var(--color-text-secondary)]">
                  {eligibilityList.items.map((item, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <CheckCircle2
                        className="mt-0.5 h-4 w-4 shrink-0 text-[var(--color-semantic-success)]"
                        strokeWidth={1.8}
                      />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
            {outcomeRes.text && (
              <div
                className={
                  eligibilityList.items.length > 0
                    ? 'mt-3 border-t border-[var(--color-border-subtle)] pt-3'
                    : ''
                }
              >
                <div className="text-xs font-semibold text-[var(--color-text-muted)]">
                  {ui.outcome}
                </div>
                <p className="mt-0.5 text-sm font-medium text-[var(--color-text-primary)]">
                  {outcomeRes.text}
                  <FallbackBadge show={outcomeRes.isFallback} label={ui.enFallback} />
                </p>
              </div>
            )}
          </section>
        )}

        {/* Documents Checklist */}
        {guide.documents.length > 0 && (
          <section className="rounded-[12px] border border-[var(--color-border-subtle)] bg-[var(--color-bg-surface)] p-4">
            <div className="flex items-center gap-2">
              <FileCheck2
                className="h-4 w-4 text-[var(--color-action-primary)]"
                strokeWidth={1.8}
              />
              <h2 className="text-sm font-bold text-[var(--color-text-primary)]">
                {ui.requiredDocs}
              </h2>
            </div>

            <div className="mt-3 space-y-2">
              {guide.documents.map((docRef) => {
                const doc = docById.get(docRef.document_id);
                const docName = pickLocalized(doc?.name, locale);
                const docDesc = pickLocalized(doc?.description, locale);
                const where = pickLocalized(doc?.where_to_get, locale);
                const checked = Boolean(checkedDocs[docRef.document_id]);

                return (
                  <div
                    key={docRef.document_id}
                    onClick={(e) => handleBlockClick(docRef.document_id, e)}
                    className={`flex items-start gap-3 rounded-[12px] border p-3 transition-colors ${
                      checked
                        ? 'border-[var(--color-semantic-success)] bg-[var(--color-semantic-success-soft)]/40'
                        : 'border-[var(--color-border-subtle)] bg-[var(--color-bg-canvas)]'
                    } ${highlightRing(docRef.document_id)}`}
                  >
                    <input
                      id={`chk-${docRef.document_id}`}
                      type="checkbox"
                      checked={checked}
                      onChange={() =>
                        setCheckedDocs((prev) => ({
                          ...prev,
                          [docRef.document_id]: !prev[docRef.document_id],
                        }))
                      }
                      onClick={(e) => e.stopPropagation()}
                      className="mt-1 h-5 w-5 rounded border-[var(--color-border-subtle)] accent-[var(--color-semantic-success)] cursor-pointer"
                    />
                    <label
                      htmlFor={`chk-${docRef.document_id}`}
                      className="min-w-0 flex-1 cursor-pointer"
                    >
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span
                          className={`text-sm font-semibold ${
                            checked
                              ? 'line-through text-[var(--color-text-muted)]'
                              : 'text-[var(--color-text-primary)]'
                          }`}
                        >
                          {docName.text || docRef.document_id}
                        </span>
                        <FallbackBadge show={docName.isFallback} label={ui.enFallback} />
                        <span className="rounded-full bg-[var(--color-bg-surface)] px-2 py-0.5 text-[10px] font-semibold uppercase text-[var(--color-text-secondary)] border border-[var(--color-border-subtle)]">
                          {docRef.requirement}
                        </span>
                      </div>
                      {docDesc.text && (
                        <p className="mt-1 text-xs text-[var(--color-text-secondary)]">
                          {docDesc.text}
                        </p>
                      )}
                      {where.text && (
                        <p className="mt-1 text-[11px] font-medium text-[var(--color-text-link)]">
                          Where to get: {where.text}
                        </p>
                      )}
                    </label>
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {/* Progress Bar */}
        {sortedSteps.length > 0 && (
          <section className="rounded-[12px] border border-[var(--color-border-subtle)] bg-[var(--color-bg-surface)] p-4">
            <div className="flex items-center justify-between text-xs font-semibold">
              <span>{ui.progressLabel}</span>
              <span className="text-[var(--color-action-primary)]">
                {doneCount} / {sortedSteps.length} ({progressPct}%)
              </span>
            </div>
            <div
              className="mt-2 h-2.5 w-full overflow-hidden rounded-full bg-[var(--color-bg-surface-subtle)]"
              role="progressbar"
              aria-valuenow={progressPct}
              aria-valuemin={0}
              aria-valuemax={100}
            >
              <div
                className="h-full rounded-full bg-[var(--color-action-primary)] transition-all duration-300"
                style={{ width: `${progressPct}%` }}
              />
            </div>
          </section>
        )}

        {/* Step-by-step Timeline */}
        <section className="space-y-3">
          <h2 className="text-sm font-bold text-[var(--color-text-primary)]">{ui.stepsTitle}</h2>
          {sortedSteps.map((step) => {
            const curStep = curLoc.steps[step.id];
            const enStep = enLoc.steps[step.id];
            const sTitle = pickField(curStep?.title, enStep?.title);
            const sBody = pickField(curStep?.body, enStep?.body);
            const sWarnings =
              curStep?.warnings && curStep.warnings.length > 0
                ? curStep.warnings
                : (enStep?.warnings ?? []);
            const isDone = Boolean(completedSteps[step.id]);
            const isExpanded = expandedSteps[step.id] ?? true;

            return (
              <article
                key={step.id}
                onClick={(e) => handleBlockClick(step.id, e)}
                className={`rounded-[12px] border bg-[var(--color-bg-surface)] p-4 transition-all ${
                  isDone
                    ? 'border-[var(--color-semantic-success)]'
                    : 'border-[var(--color-border-subtle)]'
                } ${interactionMode === 'edit' ? 'cursor-pointer' : ''} ${highlightRing(step.id)}`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-2.5 min-w-0">
                    <span
                      className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                        isDone
                          ? 'bg-[var(--color-semantic-success)] text-white'
                          : 'bg-[var(--color-action-primary)] text-white'
                      }`}
                    >
                      {isDone ? <Check className="h-4 w-4" strokeWidth={2.2} /> : step.order}
                    </span>
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wide text-[var(--color-action-primary)]">
                        <ChannelIcon channel={step.channel} />
                        <span>{step.channel.replace('_', ' ')}</span>
                        <span>·</span>
                        <span>{step.action}</span>
                      </div>
                      <h3 className="mt-0.5 text-base font-bold text-[var(--color-text-primary)]">
                        {sTitle.text || `Step ${step.order}`}
                        <FallbackBadge show={sTitle.isFallback} label={ui.enFallback} />
                      </h3>
                    </div>
                  </div>
                  <button
                    type="button"
                    aria-label={isExpanded ? 'Collapse step details' : 'Expand step details'}
                    aria-expanded={isExpanded}
                    onClick={(e) => {
                      e.stopPropagation();
                      setExpandedSteps((prev) => ({ ...prev, [step.id]: !isExpanded }));
                    }}
                    className="rounded-lg p-1.5 text-[var(--color-text-muted)] hover:bg-[var(--color-bg-surface-subtle)] cursor-pointer"
                  >
                    <ChevronDown
                      className={`h-4 w-4 transition-transform ${isExpanded ? 'rotate-180' : ''}`}
                      strokeWidth={1.8}
                    />
                  </button>
                </div>

                {isExpanded && (
                  <div className="mt-3 space-y-3 pl-9">
                    {/* Chips */}
                    {(step.cost || step.duration) && (
                      <div className="flex flex-wrap gap-2 text-xs">
                        {step.cost && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-[var(--color-bg-surface-subtle)] px-2.5 py-1 font-medium text-[var(--color-text-primary)]">
                            <Wallet className="h-3.5 w-3.5 text-[var(--color-action-primary)]" />
                            {formatCurrency(step.cost.amount, step.cost.currency, locale)}
                          </span>
                        )}
                        {step.duration && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-[var(--color-bg-surface-subtle)] px-2.5 py-1 font-medium text-[var(--color-text-primary)]">
                            <Clock className="h-3.5 w-3.5 text-[var(--color-action-primary)]" />
                            {formatDurationRange(step.duration, locale)}
                          </span>
                        )}
                      </div>
                    )}

                    {/* Rich text body */}
                    {sBody.text && (
                      <div>
                        <MarkdownView markdown={sBody.text} />
                        {sBody.isFallback && (
                          <span className="mt-1 inline-block">
                            <FallbackBadge show={true} label={ui.enFallback} />
                          </span>
                        )}
                      </div>
                    )}

                    {/* Warnings */}
                    {sWarnings.map((w, idx) => (
                      <div
                        key={idx}
                        className="flex items-start gap-2 rounded-[10px] bg-[var(--color-semantic-warning-soft)] p-2.5 text-xs text-[var(--color-semantic-warning)]"
                      >
                        <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" strokeWidth={1.8} />
                        <span>{w}</span>
                      </div>
                    ))}

                    {/* Step media */}
                    {step.media.map((m, idx) => {
                      const alt =
                        m.alt?.[locale] ||
                        m.alt?.['en-LK'] ||
                        curLoc.media_alts?.[m.asset] ||
                        enLoc.media_alts?.[m.asset] ||
                        '';
                      return (
                        <img
                          key={idx}
                          src={`/${m.asset}`}
                          alt={m.decorative ? '' : alt || `Step ${step.order} illustration`}
                          className="max-h-48 w-full rounded-[10px] border border-[var(--color-border-subtle)] object-contain bg-[var(--color-bg-surface-subtle)]"
                        />
                      );
                    })}

                    {/* Official link button */}
                    {step.link && isSafeHttpUrl(step.link.url) && (
                      <div>
                        <a
                          href={step.link.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={(e) => e.stopPropagation()}
                          className="inline-flex min-h-[40px] items-center gap-2 rounded-[12px] bg-[var(--color-action-primary)] px-4 py-2 text-xs font-semibold text-white hover:bg-[var(--color-action-primary-hover)]"
                        >
                          <ExternalLink className="h-3.5 w-3.5" strokeWidth={1.8} />
                          {ui.openOfficial}
                        </a>
                      </div>
                    )}

                    {/* Step contacts */}
                    {step.contact_ids.length > 0 && (
                      <div className="space-y-2">
                        {step.contact_ids.map((ctId) => {
                          const ct = contactById.get(ctId);
                          if (!ct) return null;
                          const lbl = pickLocalized(ct.label, locale);
                          const addr = pickLocalized(ct.address, locale);
                          const isTel =
                            ct.type === 'phone' || ct.type === 'hotline' || ct.type === 'whatsapp';
                          return (
                            <div
                              key={ctId}
                              className="rounded-[10px] border border-[var(--color-border-subtle)] bg-[var(--color-bg-canvas)] p-2.5 text-xs"
                            >
                              <div className="font-semibold text-[var(--color-text-primary)]">
                                {lbl.text}
                              </div>
                              {addr.text && (
                                <div className="mt-0.5 flex items-center gap-1 text-[var(--color-text-secondary)]">
                                  <MapPin className="h-3 w-3 shrink-0" />
                                  <span>{addr.text}</span>
                                </div>
                              )}
                              <div className="mt-1.5 flex flex-wrap gap-2">
                                {isTel ? (
                                  <a
                                    href={`tel:${ct.value.replace(/\s+/g, '')}`}
                                    onClick={(e) => e.stopPropagation()}
                                    className="inline-flex items-center gap-1 rounded-lg bg-[var(--color-action-primary-soft)] px-2.5 py-1 font-semibold text-[var(--color-action-primary)]"
                                  >
                                    <Phone className="h-3 w-3" /> {ui.callNow}: {ct.value}
                                  </a>
                                ) : (
                                  <span className="font-mono text-[var(--color-text-secondary)]">
                                    {ct.value}
                                  </span>
                                )}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}

                    {/* Mark step done */}
                    <div className="pt-1">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setCompletedSteps((prev) => ({ ...prev, [step.id]: !prev[step.id] }));
                        }}
                        className={`inline-flex min-h-[40px] items-center gap-2 rounded-[12px] border px-3.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                          isDone
                            ? 'border-[var(--color-semantic-success)] bg-[var(--color-semantic-success-soft)] text-[var(--color-semantic-success)]'
                            : 'border-[var(--color-border-subtle)] bg-[var(--color-bg-surface-subtle)] text-[var(--color-text-primary)] hover:border-[var(--color-action-primary)]'
                        }`}
                      >
                        <Check className="h-3.5 w-3.5" strokeWidth={2} />
                        {isDone ? ui.completed : ui.markDone}
                      </button>
                    </div>
                  </div>
                )}
              </article>
            );
          })}
        </section>

        {/* Official Fees */}
        {guide.costs.length > 0 && (
          <section className="rounded-[12px] border border-[var(--color-border-subtle)] bg-[var(--color-bg-surface)] p-4">
            <h2 className="text-sm font-bold text-[var(--color-text-primary)]">{ui.feesTitle}</h2>
            <div className="mt-2.5 space-y-2">
              {guide.costs.map((c) => {
                const note = curLoc.cost_notes?.[c.id] || enLoc.cost_notes?.[c.id];
                return (
                  <div
                    key={c.id}
                    onClick={(e) => handleBlockClick(c.id, e)}
                    className={`flex items-center justify-between gap-3 rounded-[10px] bg-[var(--color-bg-surface-subtle)] px-3 py-2.5 text-xs ${
                      interactionMode === 'edit' ? 'cursor-pointer' : ''
                    } ${highlightRing(c.id)}`}
                  >
                    <div>
                      <span className="font-semibold capitalize text-[var(--color-text-primary)]">
                        {c.type}
                      </span>
                      {note && <p className="text-[var(--color-text-secondary)]">{note}</p>}
                    </div>
                    <span className="shrink-0 font-bold text-[var(--color-action-primary)]">
                      {formatCurrency(c.amount, c.currency, locale)}
                    </span>
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {/* Guide-level Contact Cards */}
        {guideContacts.length > 0 && (
          <section className="space-y-2.5">
            <h2 className="text-sm font-bold text-[var(--color-text-primary)]">
              {ui.contactsTitle}
            </h2>
            {guideContacts.map((ct) => {
              const lbl = pickLocalized(ct.label, locale);
              const addr = pickLocalized(ct.address, locale);
              const isPhone =
                ct.type === 'phone' || ct.type === 'hotline' || ct.type === 'whatsapp';
              const isEmail = ct.type === 'email';
              return (
                <div
                  key={ct.id}
                  onClick={(e) => handleBlockClick(ct.id, e)}
                  className={`rounded-[12px] border border-[var(--color-border-subtle)] bg-[var(--color-bg-surface)] p-3.5 ${
                    interactionMode === 'edit' ? 'cursor-pointer' : ''
                  } ${highlightRing(ct.id)}`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="text-xs font-semibold uppercase tracking-wide text-[var(--color-text-muted)]">
                        {ct.type}
                      </div>
                      <div className="text-sm font-bold text-[var(--color-text-primary)]">
                        {lbl.text}
                        <FallbackBadge show={lbl.isFallback} label={ui.enFallback} />
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        copyValue(ct.id, ct.value);
                      }}
                      className="inline-flex items-center gap-1 rounded-lg border border-[var(--color-border-subtle)] px-2.5 py-1 text-xs font-medium text-[var(--color-text-secondary)] hover:bg-[var(--color-bg-surface-subtle)] cursor-pointer"
                    >
                      <Copy className="h-3 w-3" />
                      {copiedId === ct.id ? ui.copied : ui.copy}
                    </button>
                  </div>

                  {ct.hours && (
                    <p className="mt-1 text-xs text-[var(--color-text-secondary)]">{ct.hours}</p>
                  )}
                  {addr.text && (
                    <p className="mt-1 flex items-center gap-1 text-xs text-[var(--color-text-secondary)]">
                      <MapPin className="h-3.5 w-3.5 shrink-0 text-[var(--color-action-primary)]" />
                      <span>{addr.text}</span>
                    </p>
                  )}

                  <div className="mt-2.5 flex flex-wrap gap-2">
                    {isPhone && (
                      <a
                        href={`tel:${ct.value.replace(/\s+/g, '')}`}
                        onClick={(e) => e.stopPropagation()}
                        className="inline-flex items-center gap-1.5 rounded-[10px] bg-[var(--color-action-primary)] px-3 py-1.5 text-xs font-semibold text-white"
                      >
                        <Phone className="h-3.5 w-3.5" />
                        {ct.value}
                      </a>
                    )}
                    {isEmail && (
                      <a
                        href={`mailto:${ct.value}`}
                        onClick={(e) => e.stopPropagation()}
                        className="inline-flex items-center gap-1.5 rounded-[10px] bg-[var(--color-action-primary-soft)] px-3 py-1.5 text-xs font-semibold text-[var(--color-action-primary)]"
                      >
                        <Mail className="h-3.5 w-3.5" />
                        {ct.value}
                      </a>
                    )}
                    {!isPhone && !isEmail && (
                      <span className="text-xs font-mono text-[var(--color-text-primary)]">
                        {ct.value}
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </section>
        )}

        {/* FAQ Accordion */}
        {faqs.items.length > 0 && (
          <section className="rounded-[12px] border border-[var(--color-border-subtle)] bg-[var(--color-bg-surface)] p-4">
            <div className="flex items-center gap-2">
              <HelpCircle
                className="h-4 w-4 text-[var(--color-action-primary)]"
                strokeWidth={1.8}
              />
              <h2 className="text-sm font-bold text-[var(--color-text-primary)]">
                {ui.faqTitle}
                <FallbackBadge show={faqs.isFallback} label={ui.enFallback} />
              </h2>
            </div>

            <div className="mt-3 divide-y divide-[var(--color-border-subtle)]">
              {faqs.items.map((faq, idx) => {
                const faqBlockId = faq.id || `faq_${idx}`;
                const open = Boolean(openFaqs[idx]);
                return (
                  <div
                    key={faqBlockId}
                    className={`py-2.5 ${highlightRing(faqBlockId)} rounded-lg`}
                    onClick={(e) => handleBlockClick(faqBlockId, e)}
                  >
                    <button
                      type="button"
                      aria-expanded={open}
                      onClick={(e) => {
                        e.stopPropagation();
                        setOpenFaqs((prev) => ({ ...prev, [idx]: !prev[idx] }));
                        if (interactionMode === 'edit' && onSelectBlock) {
                          onSelectBlock(faqBlockId);
                        }
                      }}
                      className="flex w-full items-center justify-between gap-2 text-left text-sm font-semibold text-[var(--color-text-primary)] cursor-pointer"
                    >
                      <span>{faq.q || 'Question'}</span>
                      <ChevronDown
                        className={`h-4 w-4 shrink-0 transition-transform ${open ? 'rotate-180' : ''}`}
                      />
                    </button>
                    {open && (
                      <p className="mt-1.5 text-xs leading-relaxed text-[var(--color-text-secondary)]">
                        {faq.a || 'Answer'}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {/* Related Guides */}
        {guide.related.length > 0 && (
          <section className="rounded-[12px] border border-[var(--color-border-subtle)] bg-[var(--color-bg-surface)] p-4">
            <h2 className="text-sm font-bold text-[var(--color-text-primary)]">
              {ui.relatedTitle}
            </h2>
            <div className="mt-2.5 space-y-2">
              {guide.related.map((rel) => {
                const matched = relatedGuides.find((g) => g.id === rel.guide_id);
                return (
                  <div
                    key={rel.guide_id}
                    className="flex items-center justify-between rounded-[10px] bg-[var(--color-bg-surface-subtle)] px-3 py-2 text-xs"
                  >
                    <span className="font-semibold text-[var(--color-text-primary)]">
                      {matched?.title || rel.guide_id}
                    </span>
                    <span className="rounded-full bg-[var(--color-bg-surface)] px-2 py-0.5 text-[10px] font-semibold capitalize text-[var(--color-text-secondary)]">
                      {rel.relation.replace('_', ' ')}
                    </span>
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {/* Official Sources */}
        {guide.sources.length > 0 && (
          <section className="rounded-[12px] border border-[var(--color-border-subtle)] bg-[var(--color-bg-surface)] p-4">
            <h2 className="text-xs font-bold uppercase tracking-wide text-[var(--color-text-muted)]">
              {ui.sourcesTitle}
            </h2>
            <div className="mt-2 space-y-1.5">
              {guide.sources.map((srcId) => {
                const src = sourceById.get(srcId);
                if (!src) return null;
                return (
                  <a
                    key={srcId}
                    href={src.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-between gap-2 text-xs text-[var(--color-text-link)] hover:underline"
                  >
                    <span className="inline-flex items-center gap-1.5 truncate">
                      <Link2 className="h-3.5 w-3.5 shrink-0" />
                      <span className="truncate">{src.title}</span>
                    </span>
                    <span className="shrink-0 text-[10px] text-[var(--color-text-muted)]">
                      {src.retrieved_at}
                    </span>
                  </a>
                );
              })}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
