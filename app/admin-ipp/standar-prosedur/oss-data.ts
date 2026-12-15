import { z } from 'zod';

const ossRowSchema = z.object({
  id: z.union([z.number(), z.string().trim().min(1)]).transform(String),
  values: z.record(
    z.string(),
    z.union([z.string(), z.number(), z.boolean()]).nullable(),
  ),
});

const ossListSchema = z.object({
  data: z.object({
    active: z.boolean().optional(),
    rows: z.array(ossRowSchema).nullish(),
  }),
});

export type OssRow = z.output<typeof ossRowSchema>;

export function parseOssRows(result: unknown): OssRow[] {
  const parsed = ossListSchema.safeParse(result);
  if (!parsed.success)
    throw new Error('Format daftar data OSS tidak dikenali.');

  const { active, rows } = parsed.data.data;
  if (rows) return rows;
  if (active === false) return [];
  throw new Error('Daftar baris data OSS tidak ditemukan.');
}
