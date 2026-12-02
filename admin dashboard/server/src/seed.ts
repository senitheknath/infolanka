import {
  createId,
  normalizeNfcDeep,
  type Agency,
  type Contact,
  type Guide,
  type RequiredDocument,
  type SourceRef,
} from '../../shared/src/index';

export interface SeedBundle {
  agencies: Agency[];
  contacts: Contact[];
  documents: RequiredDocument[];
  sources: SourceRef[];
  guides: Guide[];
}

export function buildSeedBundle(): SeedBundle {
  const today = new Date().toISOString().slice(0, 10);
  const now = new Date().toISOString();
  const nextReview = new Date(Date.now() + 180 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);

  const agDrpId = createId('agency');
  const agPoliceId = createId('agency');

  const ctDrpHotlineId = createId('contact');
  const ctDrpOfficeId = createId('contact');
  const ctPolicePortalId = createId('contact');

  const docPoliceId = createId('document');
  const docBirthCertId = createId('document');
  const docPhotosId = createId('document');

  const srcDrpId = createId('source');

  const guideId = createId('guide');
  const step1Id = createId('step');
  const step2Id = createId('step');
  const step3Id = createId('step');
  const step4Id = createId('step');
  const cost1Id = createId('cost');
  const callout1Id = createId('callout');
  const faq1Id = createId('faq');
  const faq2Id = createId('faq');

  const agencies: Agency[] = [
    {
      id: agDrpId,
      name: {
        en: '[SAMPLE] Department for Registration of Persons (Placeholder)',
        si: '[නියැදිය] පුද්ගලයන් ලියාපදිංචි කිරීමේ දෙපාර්තමේන්තුව',
        ta: '[மாதிரி] ஆட்பதிவுத் திணைக்களம்',
      },
      website: 'https://drp.example.org',
      hotline: '+94 11 000 0101',
      email: 'info-sample@drp.example.org',
      status: 'active',
    },
    {
      id: agPoliceId,
      name: {
        en: '[SAMPLE] Sri Lanka Police — Complaint Desk (Placeholder)',
        si: '[නියැදිය] ශ්‍රී ලංකා පොලිසිය — පැමිණිලි අංශය',
        ta: '[மாதிரி] இலங்கை காவல்துறை — முறைப்பாட்டுப் பிரிவு',
      },
      website: 'https://police.example.org',
      hotline: '+94 11 000 0102',
      email: 'complaints-sample@police.example.org',
      status: 'active',
    },
  ];

  const contacts: Contact[] = [
    {
      id: ctDrpHotlineId,
      type: 'hotline',
      agency_id: agDrpId,
      label: {
        en: '[SAMPLE] NIC Citizen Helpline (Placeholder)',
        si: '[නියැදිය] ජාතික හැඳුනුම්පත් උපකාරක සේවාව',
        ta: '[மாதிரி] தேசிய அடையாள அட்டை உதவி எண்',
      },
      value: '+94 11 000 0101',
      hours: 'Mon–Fri 08:30–16:15 (Sample hours)',
      address: { en: '', si: '', ta: '' },
      geo: null,
      status: 'active',
      last_verified: today,
    },
    {
      id: ctDrpOfficeId,
      type: 'office',
      agency_id: agDrpId,
      label: {
        en: '[SAMPLE] Main Identity Office Counter (Placeholder)',
        si: '[නියැදිය] ප්‍රධාන හැඳුනුම්පත් කාර්යාලය',
        ta: '[மாதிரி] தலைமை அடையாள அலுவலகம்',
      },
      value: '011 000 0103',
      hours: 'Mon–Fri 08:30–15:30 (Sample hours)',
      address: {
        en: '100 Sample Civic Tower, Battaramulla (Placeholder Address)',
        si: '100 නියැදි ගොඩනැගිල්ල, බත්තරමුල්ල (නියැදි ලිපිනය)',
        ta: '100 மாதிரி கட்டிடம், பத்தரமுல்லை (மாதிரி முகவரி)',
      },
      geo: { lat: 6.8995, lng: 79.9186 },
      status: 'active',
      last_verified: today,
    },
    {
      id: ctPolicePortalId,
      type: 'email',
      agency_id: agPoliceId,
      label: {
        en: '[SAMPLE] Lost Property Verification Desk (Placeholder)',
        si: '[නියැදිය] නැතිවූ ලේඛන පරීක්ෂණ අංශය',
        ta: '[மாதிரி] தொலைந்த ஆவண சரிபார்ப்பு பிரிவு',
      },
      value: 'lost-desk-sample@police.example.org',
      hours: '24/7 Sample Desk',
      address: {
        en: 'Nearest Local Police Station (Sample)',
        si: 'ළඟම ඇති පොලිස් ස්ථානය (නියැදිය)',
        ta: 'அருகிலுள்ள காவல் நிலையம் (மாதிரி)',
      },
      geo: null,
      status: 'active',
      last_verified: today,
    },
  ];

  const documents: RequiredDocument[] = [
    {
      id: docPoliceId,
      name: {
        en: '[SAMPLE] Certified Police Complaint Extract',
        si: '[නියැදිය] සහතික කළ පොලිස් පැමිණිලි උපුටනය',
        ta: '[மாதிரி] சான்றளிக்கப்பட்ட காவல் முறைப்பாட்டுச் சான்று',
      },
      description: {
        en: 'Placeholder description: official extract issued after reporting a lost card.',
        si: 'නියැදි විස්තරය: නැතිවූ කාඩ්පත පිළිබඳ පොලිස් පැමිණිල්ලේ පිටපත.',
        ta: 'மாதிரி விளக்கம்: தொலைந்த அட்டை குறித்த முறைப்பாட்டுச் சான்று.',
      },
      where_to_get: {
        en: 'Nearest Police Station (Sample)',
        si: 'ළඟම පොලිස් ස්ථානය (නියැදිය)',
        ta: 'அருகிலுள்ள காவல் நிலையம் (மாதிரி)',
      },
      get_it_guide_id: null,
      status: 'active',
    },
    {
      id: docBirthCertId,
      name: {
        en: '[SAMPLE] Original Birth Certificate',
        si: '[නියැදිය] මුල් උප්පැන්න සහතිකය',
        ta: '[மாதிரி] மூலப் பிறப்புச் சான்றிதழ்',
      },
      description: {
        en: 'Placeholder description: original certificate or certified copy for identity verification.',
        si: 'නියැදි විස්තරය: අනන්‍යතාව තහවුරු කිරීම සඳහා උප්පැන්න සහතිකය.',
        ta: 'மாதிரி விளக்கம்: அடையாளத்தை உறுதிப்படுத்த பிறப்புச் சான்றிதழ்.',
      },
      where_to_get: {
        en: 'Divisional Secretariat / Registrar Office (Sample)',
        si: 'ප්‍රාදේශීය ලේකම් කාර්යාලය (නියැදිය)',
        ta: 'பிரதேச செயலகம் (மாதிரி)',
      },
      get_it_guide_id: null,
      status: 'active',
    },
    {
      id: docPhotosId,
      name: {
        en: '[SAMPLE] ICAO-Standard Colour Photographs (2 copies)',
        si: '[නියැදිය] වර්ණ ඡායාරූප 2ක් (ICAO ප්‍රමිතිය)',
        ta: '[மாதிரி] ICAO தர வண்ணப் புகைப்படங்கள் (2 பிரதிகள்)',
      },
      description: {
        en: 'Placeholder description: recent studio photos meeting official background and size guidelines.',
        si: 'නියැදි විස්තරය: මෑතකදී ලබාගත් වර්ණ ඡායාරූප.',
        ta: 'மாதிரி விளக்கம்: சமீபத்தில் எடுக்கப்பட்ட புகைப்படங்கள்.',
      },
      where_to_get: {
        en: 'Authorized Photo Studio (Sample)',
        si: 'අනුමත ඡායාරූප ශාලාව (නියැදිය)',
        ta: 'அங்கீகரிக்கப்பட்ட புகைப்பட நிலையம் (மாதிரி)',
      },
      get_it_guide_id: null,
      status: 'active',
    },
  ];

  const sources: SourceRef[] = [
    {
      id: srcDrpId,
      type: 'official_portal',
      title: '[SAMPLE] Placeholder NIC Replacement Information Circular',
      url: 'https://drp.example.org/guides/replace-lost-nic',
      retrieved_at: today,
      status: 'active',
    },
  ];

  const guides: Guide[] = [
    {
      schema_version: '1.0.0',
      id: guideId,
      slug: 'replace-lost-national-id',
      jurisdiction: 'LK',
      type: 'replace',
      category: 'identity',
      service_name: 'National Identity Card',
      variant: 'lost',
      agency_ids: [agDrpId, agPoliceId],
      documents: [
        { document_id: docPoliceId, requirement: 'required', note_key: null },
        { document_id: docBirthCertId, requirement: 'required', note_key: null },
        { document_id: docPhotosId, requirement: 'optional', note_key: null },
      ],
      steps: [
        {
          id: step1Id,
          order: 1,
          action: 'verify',
          channel: 'in_person',
          link: { url: 'https://police.example.org/lost-property', kind: 'official' },
          contact_ids: [ctPolicePortalId],
          cost: null,
          duration: { min: 'PT30M', max: 'PT2H' },
          media: [],
          applies_when: null,
        },
        {
          id: step2Id,
          order: 2,
          action: 'prepare',
          channel: 'in_person',
          link: null,
          contact_ids: [],
          cost: null,
          duration: { min: 'PT20M', max: 'PT45M' },
          media: [],
          applies_when: null,
        },
        {
          id: step3Id,
          order: 3,
          action: 'submit',
          channel: 'in_person',
          link: { url: 'https://drp.example.org/sample-form', kind: 'official' },
          contact_ids: [ctDrpOfficeId],
          cost: { amount: '1000.00', currency: 'LKR' },
          duration: { min: 'PT30M', max: 'PT1H' },
          media: [],
          applies_when: null,
        },
        {
          id: step4Id,
          order: 4,
          action: 'collect',
          channel: 'in_person',
          link: null,
          contact_ids: [ctDrpHotlineId],
          cost: null,
          duration: { min: 'PT15M', max: 'PT30M' },
          media: [],
          applies_when: null,
        },
      ],
      costs: [
        {
          id: cost1Id,
          type: 'fee',
          amount: '1000.00',
          currency: 'LKR',
          valid_from: today,
          valid_to: null,
        },
      ],
      processing_time: { min: 'P3D', max: 'P14D' },
      validity: { duration: 'P10Y' },
      related: [],
      sources: [srcDrpId],
      contact_ids: [ctDrpHotlineId, ctDrpOfficeId],
      callouts: [{ id: callout1Id, kind: 'warning' }],
      media: [],
      block_order: [
        { kind: 'document', ref_id: docPoliceId },
        { kind: 'document', ref_id: docBirthCertId },
        { kind: 'document', ref_id: docPhotosId },
        { kind: 'callout', ref_id: callout1Id },
        { kind: 'step', ref_id: step1Id },
        { kind: 'step', ref_id: step2Id },
        { kind: 'step', ref_id: step3Id },
        { kind: 'step', ref_id: step4Id },
        { kind: 'fee', ref_id: cost1Id },
        { kind: 'contact', ref_id: ctDrpHotlineId },
        { kind: 'contact', ref_id: ctDrpOfficeId },
        { kind: 'faq', ref_id: faq1Id },
        { kind: 'faq', ref_id: faq2Id },
      ],
      review_comments: [],
      locales: {
        'en-LK': {
          status: 'draft',
          title: '[SAMPLE] Replace a lost National Identity Card',
          summary:
            'SAMPLE PLACEHOLDER GUIDE: Follow these example steps to understand how a citizen guide for replacing a lost NIC is structured. Replace all placeholder fees, links, and procedures with verified government details before publishing.',
          eligibility: [
            '[SAMPLE] Sri Lankan citizens aged 15 and above whose NIC was lost or stolen',
            '[SAMPLE] Applicants holding a certified police report extract',
          ],
          outcome:
            '[SAMPLE] A duplicate National Identity Card issued with your original NIC number.',
          steps: {
            [step1Id]: {
              title: '[SAMPLE] File a lost-card complaint at the Police Station',
              body: 'Visit your nearest police station to lodge a lost-property entry and obtain a **certified complaint extract**.\n\n> [!WARNING] SAMPLE ONLY: Never use this placeholder procedure as official legal guidance.',
              warnings: ['[SAMPLE] Keep the receipt reference number safely.'],
            },
            [step2Id]: {
              title: '[SAMPLE] Gather your birth certificate and supporting papers',
              body: 'Prepare your **original Birth Certificate** and obtain Grama Niladhari certification using the sample checklist above.',
              warnings: [],
            },
            [step3Id]: {
              title: '[SAMPLE] Submit the replacement application and pay the fee',
              body: 'Submit the completed form at your Divisional Secretariat or the sample office listed at [drp.example.org](https://drp.example.org/sample-form).',
              warnings: ['[SAMPLE] Example fee shown (LKR 1,000.00) is placeholder data only.'],
            },
            [step4Id]: {
              title: '[SAMPLE] Collect your replacement NIC',
              body: 'Bring your official receipt once notified, or await registered post delivery.',
              warnings: [],
            },
          },
          faqs: [
            {
              id: faq1Id,
              q: '[SAMPLE] Is this real government fee or procedure information?',
              a: 'No. Every fee, phone number, and link in this seed guide is clearly marked SAMPLE/PLACEHOLDER for testing the CMS.',
            },
            {
              id: faq2Id,
              q: '[SAMPLE] Can I track my replacement application status?',
              a: 'In a real published guide, include the verified agency helpline or official tracking portal link here.',
            },
          ],
          common_mistakes: ['[SAMPLE] Forgetting to bring the original Birth Certificate.'],
          search_terms: ['nic', 'lost id', 'identity card', 'sample'],
          callouts: {
            [callout1Id]: {
              title: 'SAMPLE PLACEHOLDER NOTICE',
              body: 'All fees, addresses, and phone numbers in this sample guide are placeholders (`example.org`). Verify with official circulars before publishing.',
            },
          },
          cost_notes: {
            [cost1Id]: '[SAMPLE] Placeholder duplicate card fee (verify actual gazette fee)',
          },
        },
        'si-LK': {
          status: 'draft',
          title: '[නියැදිය] නැතිවූ ජාතික හැඳුනුම්පත නැවත ලබා ගැනීම',
          summary:
            'නියැදි මාර්ගෝපදේශය: මෙය පද්ධතිය පරීක්ෂා කිරීම සඳහා ඇතුළත් කළ නියැදි අන්තර්ගතයකි. ප්‍රකාශනයට පෙර නිල තොරතුරු යාවත්කාලීන කරන්න.',
          eligibility: ['[නියැදිය] ජාතික හැඳුනුම්පත නැතිවූ ශ්‍රී ලාංකික පුරවැසියන්'],
          outcome: '[නියැදිය] අනුපිටපත් ජාතික හැඳුනුම්පතක් නිකුත් කෙරේ.',
          steps: {
            [step1Id]: {
              title: '[නියැදිය] පොලිස් පැමිණිල්ලක් ඉදිරිපත් කරන්න',
              body: 'ළඟම ඇති පොලිස් ස්ථානය වෙත ගොස් පැමිණිලි පිටපතක් ලබා ගන්න.',
              warnings: [],
            },
          },
          faqs: [],
          common_mistakes: [],
          search_terms: ['ජාතික හැඳුනුම්පත', 'නියැදිය'],
        },
        'ta-LK': {
          status: 'draft',
          title: '[மாதிரி] தொலைந்த தேசிய அடையாள அட்டையை மீண்டும் பெறுதல்',
          summary:
            'மாதிரி வழிகாட்டி: இது CMS சோதனைக்கான மாதிரி உள்ளடக்கம் ஆகும். வெளியிடும் முன் அதிகாரப்பூர்வ விவரங்களைச் சரிபார்க்கவும்.',
          eligibility: ['[மாதிரி] அடையாள அட்டையைத் தொலைத்த இலங்கைப் பிரஜைகள்'],
          outcome: '[மாதிரி] மாற்று தேசிய அடையாள அட்டை வழங்கப்படும்.',
          steps: {
            [step1Id]: {
              title: '[மாதிரி] காவல் நிலையத்தில் முறைப்பாடு பதிவு செய்யவும்',
              body: 'அருகிலுள்ள காவல் நிலையத்தில் முறைப்பாட்டுச் சான்றிதழைப் பெறவும்.',
              warnings: [],
            },
          },
          faqs: [],
          common_mistakes: [],
          search_terms: ['தேசிய அடையாள அட்டை', 'மாதிரி'],
        },
      },
      lifecycle: {
        status: 'draft',
        version: 1,
        confidence: 'unverified',
        last_verified: today,
        next_review_due: nextReview,
        created_by: 'Sample Seeder',
        updated_by: 'Sample Seeder',
        created_at: now,
        updated_at: now,
      },
    },
  ];

  return normalizeNfcDeep({
    agencies,
    contacts,
    documents,
    sources,
    guides,
  });
}
