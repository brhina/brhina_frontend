export type FieldPatch<T, Clearable extends keyof T> = {
  [K in keyof T]?: K extends Clearable ? T[K] | null : T[K];
};

/** Compare the editor's original values and the submitted fields only.
 * PATCH preserves omitted fields. Clearing an optional value requires JSON null.
 */
export function changedFields<T extends object, K extends keyof T>(
  initial: T,
  values: T,
  clearable: readonly K[],
): FieldPatch<T, K> {
  const changes: FieldPatch<T, K> = {};
  for (const key of Object.keys(values) as (keyof T)[]) {
    const value = values[key];
    if (JSON.stringify(value) === JSON.stringify(initial[key])) continue;
    if (value === undefined && !clearable.some((field) => field === key)) continue;
    Object.assign(changes, { [key]: value ?? null });
  }
  return changes;
}
