import { useMemo, useState, type ChangeEvent } from 'react';
import type { FormErrors } from '../types/common';

type FieldElement = HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement;

/**
 * Controlled-form helper shared by every form. Errors are calculated from the
 * current values, but only shown for fields the user has already visited.
 */
export function useForm<T extends Record<keyof T, string>>(
  initialValues: T,
  validate: (values: T) => FormErrors<T>,
) {
  const [values, setValues] = useState<T>(initialValues);
  const [touched, setTouched] = useState<Partial<Record<keyof T, boolean>>>({});

  const errors = useMemo(() => validate(values), [validate, values]);
  const isValid = Object.keys(errors).length === 0;

  const getFieldProps = (name: keyof T & string) => ({
    name,
    value: values[name],
    onChange: (event: ChangeEvent<FieldElement>) =>
      setValues((previous) => ({ ...previous, [name]: event.target.value })),
    onBlur: () => setTouched((previous) => ({ ...previous, [name]: true })),
  });

  const setFieldValue = (name: keyof T & string, value: string) => {
    setValues((previous) => ({ ...previous, [name]: value }));
    setTouched((previous) => ({ ...previous, [name]: true }));
  };

  const getError = (name: keyof T): string | undefined => (touched[name] ? errors[name] : undefined);

  const touchAll = () =>
    setTouched(Object.fromEntries(Object.keys(values).map((key) => [key, true])) as Record<keyof T, boolean>);

  return { values, isValid, getFieldProps, setFieldValue, getError, touchAll };
}
