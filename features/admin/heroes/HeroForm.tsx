'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import CrudModal from '@/components/admin/crud/CrudModal';
import { isServerApiError } from '@/lib/api-error';
import { AdminHeroApiError } from '@/services/admin/heroes';
import type { HeroPayload } from '@/types/hero';
import {
  HERO_FIELD_LIMITS,
  heroSchema,
  type HeroFormValues,
} from './heroSchema';
import styles from './styles.module.css';

const HERO_FIELDS: (keyof HeroFormValues)[] = [
  'title',
  'description_part_one',
  'description_part_two',
];

type Props = {
  saving: boolean;
  onCancel: () => void;
  onSubmit: (payload: HeroPayload) => Promise<void>;
};

export default function HeroForm({ saving, onCancel, onSubmit }: Props) {
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<HeroFormValues>({
    resolver: zodResolver(heroSchema),
    defaultValues: {
      title: '',
      description_part_one: '',
      description_part_two: '',
    },
  });

  const submit = handleSubmit(async (values) => {
    try {
      await onSubmit({
        title: values.title.trim(),
        description_part_one: values.description_part_one.trim(),
        description_part_two: values.description_part_two.trim(),
      });
    } catch (error) {
      if (isServerApiError(error)) return;

      if (error instanceof AdminHeroApiError && error.fields) {
        let hasFieldError = false;

        HERO_FIELDS.forEach((field) => {
          const message = error.fields?.[field]?.[0];
          if (message) {
            hasFieldError = true;
            setError(field, { type: 'server', message });
          }
        });

        if (hasFieldError) return;
      }

      setError('root', {
        message:
          error instanceof Error ? error.message : 'خطا در ذخیره اطلاعات هیرو',
      });
    }
  });

  return (
    <CrudModal title="ثبت اطلاعات هیرو" size="large">
      <form onSubmit={submit} noValidate>
        {errors.root?.message && (
          <p className={styles.formError} role="alert">
            {errors.root.message}
          </p>
        )}

        <div className={styles.formGrid}>
          <div className={styles.field}>
            <label className={styles.label} htmlFor="hero-title">
              عنوان *
            </label>
            <input
              className={styles.input}
              id="hero-title"
              type="text"
              maxLength={HERO_FIELD_LIMITS.title}
              aria-invalid={Boolean(errors.title)}
              placeholder="مثال: صنایع چوبی تشکر"
              {...register('title')}
            />
            {errors.title?.message && (
              <span className={styles.fieldError}>{errors.title.message}</span>
            )}
          </div>

          <div className={styles.field}>
            <label className={styles.label} htmlFor="hero-description-one">
              توضیح کوتاه *
            </label>
            <input
              className={styles.input}
              id="hero-description-one"
              type="text"
              maxLength={HERO_FIELD_LIMITS.descriptionPartOne}
              aria-invalid={Boolean(errors.description_part_one)}
              placeholder="زیرعنوان کوتاه بخش معرفی"
              {...register('description_part_one')}
            />
            {errors.description_part_one?.message && (
              <span className={styles.fieldError}>
                {errors.description_part_one.message}
              </span>
            )}
          </div>

          <div className={styles.field}>
            <label className={styles.label} htmlFor="hero-description-two">
              توضیح کامل *
            </label>
            <textarea
              className={styles.textarea}
              id="hero-description-two"
              maxLength={HERO_FIELD_LIMITS.descriptionPartTwo}
              aria-invalid={Boolean(errors.description_part_two)}
              placeholder="متن کامل معرفی مجموعه"
              {...register('description_part_two')}
            />
            {errors.description_part_two?.message && (
              <span className={styles.fieldError}>
                {errors.description_part_two.message}
              </span>
            )}
          </div>
        </div>

        <div className={styles.formActions}>
          <button className={styles.primaryButton} type="submit" disabled={saving}>
            {saving ? 'در حال ذخیره...' : 'ثبت اطلاعات'}
          </button>
          <button
            className={styles.secondaryButton}
            type="button"
            disabled={saving}
            onClick={onCancel}
          >
            انصراف
          </button>
        </div>
      </form>
    </CrudModal>
  );
}
