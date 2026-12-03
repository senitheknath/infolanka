import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useNavigate } from 'react-router-dom';
import { zodResolver } from '@hookform/resolvers/zod';
import { FilePlus2, Sparkles } from 'lucide-react';
import { z } from 'zod';
import {
  GUIDE_TEMPLATES,
  GuideCategorySchema,
  createGuideFromTemplate,
  slugify,
  type GuideTemplateMeta,
} from '@shared/index';
import { ApiError, api } from '../../api/client';
import { useApp } from '../../contexts/appContextStore';
import { Button, INPUT_CLASS, LABEL_CLASS, Modal } from '../common/UiPrimitives';

const NewGuideFormSchema = z.object({
  title: z.string().trim().min(3, 'Enter a guide title of at least 3 characters'),
  serviceName: z.string().trim().optional(),
  category: GuideCategorySchema,
});

type NewGuideFormValues = z.infer<typeof NewGuideFormSchema>;

export function NewGuideModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [selectedTemplate, setSelectedTemplate] = useState<GuideTemplateMeta['id'] | 'blank'>(
    'apply',
  );
  const { actor, notify, t } = useApp();
  const navigate = useNavigate();

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<NewGuideFormValues>({
    resolver: zodResolver(NewGuideFormSchema),
    defaultValues: {
      title: '',
      serviceName: '',
      category: 'identity',
    },
  });

  const onSubmit = async (values: NewGuideFormValues) => {
    try {
      const draft = createGuideFromTemplate(selectedTemplate, actor.name);
      const baseSlug = slugify(values.title);
      draft.slug = baseSlug;
      draft.category = values.category;
      draft.service_name = values.serviceName?.trim() || values.title;
      draft.locales['en-LK'].title = values.title;

      let createdSlug = baseSlug;
      try {
        const res = await api.createGuide(draft);
        createdSlug = res.guide.slug;
      } catch (err) {
        if (!(err instanceof ApiError) || err.code !== 'SLUG_EXISTS') {
          throw err;
        }
        const fallbackSlug = `${baseSlug}-${draft.id.slice(-5)}`;
        draft.slug = fallbackSlug;
        const res = await api.createGuide(draft);
        createdSlug = res.guide.slug;
        notify({
          tone: 'info',
          title: t('msg.slugAdjusted'),
          message: createdSlug,
        });
      }

      notify({
        tone: 'success',
        title: t('msg.guideCreated'),
      });
      reset();
      onClose();
      navigate(`/guides/${createdSlug}`);
    } catch (err) {
      notify({
        tone: 'error',
        title: t('msg.saveFailed', { item: t('citizen.guideLabel').toLowerCase() }),
        message: err instanceof Error ? err.message : undefined,
      });
    }
  };

  return (
    <Modal open={open} onClose={onClose} title={t('newGuide.title')} maxWidth="max-w-2xl">
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label htmlFor="new-guide-title" className={LABEL_CLASS}>
              {t('fields.title')} *
            </label>
            <input
              id="new-guide-title"
              type="text"
              {...register('title')}
              placeholder={t('newGuide.titlePlaceholder')}
              className={INPUT_CLASS}
            />
            {errors.title && (
              <p className="mt-1 text-xs font-medium text-[var(--color-semantic-danger)]">
                {t('msg.titleRequired')}
              </p>
            )}
          </div>
          <div>
            <label htmlFor="new-guide-service" className={LABEL_CLASS}>
              {t('fields.serviceName')}
            </label>
            <input
              id="new-guide-service"
              type="text"
              {...register('serviceName')}
              placeholder={t('newGuide.servicePlaceholder')}
              className={INPUT_CLASS}
            />
          </div>
        </div>

        <div>
          <label htmlFor="new-guide-category" className={LABEL_CLASS}>
            {t('fields.category')}
          </label>
          <select id="new-guide-category" {...register('category')} className={INPUT_CLASS}>
            {GuideCategorySchema.options.map((cat) => (
              <option key={cat} value={cat}>
                {cat.replace('-', ' ')}
              </option>
            ))}
          </select>
        </div>

        <div>
          <span className={LABEL_CLASS}>{t('newGuide.chooseTemplate')}</span>
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            {GUIDE_TEMPLATES.map((tpl) => {
              const active = selectedTemplate === tpl.id;
              return (
                <button
                  key={tpl.id}
                  type="button"
                  onClick={() => setSelectedTemplate(tpl.id)}
                  className={`rounded-[12px] border p-3 text-left transition-colors cursor-pointer ${
                    active
                      ? 'border-[var(--color-action-primary)] bg-[var(--color-action-primary-soft)]'
                      : 'border-[var(--color-border-subtle)] bg-[var(--color-bg-surface)] hover:bg-[var(--color-bg-surface-subtle)]'
                  }`}
                >
                  <div className="flex items-center gap-2 text-sm font-semibold text-[var(--color-text-primary)]">
                    <Sparkles
                      className="h-4 w-4 text-[var(--color-action-primary)]"
                      strokeWidth={1.8}
                    />
                    {t(`template.${tpl.id}` as const)}
                  </div>
                </button>
              );
            })}

            <button
              type="button"
              onClick={() => setSelectedTemplate('blank')}
              className={`rounded-[12px] border p-3 text-left transition-colors cursor-pointer ${
                selectedTemplate === 'blank'
                  ? 'border-[var(--color-action-primary)] bg-[var(--color-action-primary-soft)]'
                  : 'border-[var(--color-border-subtle)] bg-[var(--color-bg-surface)] hover:bg-[var(--color-bg-surface-subtle)]'
              }`}
            >
              <div className="flex items-center gap-2 text-sm font-semibold text-[var(--color-text-primary)]">
                <FilePlus2
                  className="h-4 w-4 text-[var(--color-text-secondary)]"
                  strokeWidth={1.8}
                />
                {t('newGuide.blankTitle')}
              </div>
            </button>
          </div>
        </div>

        <div className="flex justify-end gap-2 pt-2">
          <Button variant="secondary" onClick={onClose}>
            {t('actions.cancel')}
          </Button>
          <Button type="submit" variant="primary" disabled={isSubmitting}>
            {isSubmitting ? t('states.creating') : t('actions.createGuide')}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
