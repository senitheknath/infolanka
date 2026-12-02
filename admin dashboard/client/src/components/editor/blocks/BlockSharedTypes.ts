import type {
  Agency,
  BlockKind,
  Contact,
  Guide,
  GuideIndexItem,
  LocaleCode,
  RequiredDocument,
  SourceRef,
} from '@shared/index';
import type { WithUsage } from '../../../api/client';

export interface BlockEditorProps {
  kind: BlockKind;
  refId: string;
  guide: Guide;
  locale: LocaleCode;
  onChangeGuide: (updater: (prev: Guide) => Guide) => void;
  contacts: Array<WithUsage<Contact>>;
  agencies: Array<WithUsage<Agency>>;
  documents: Array<WithUsage<RequiredDocument>>;
  sources: Array<WithUsage<SourceRef>>;
  guides: GuideIndexItem[];
  onRefreshCollections: () => void;
}
