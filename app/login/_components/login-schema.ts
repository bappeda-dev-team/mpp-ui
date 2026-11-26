import { z } from 'zod';

export const loginSchema = z.object({
  email: z
    .string()
    .trim()
    .min(1, 'Email wajib diisi.')
    .pipe(z.email('Format email tidak valid.')),
  password: z.string().min(1, 'Kata sandi wajib diisi.'),
  captcha: z
    .string()
    .trim()
    .min(1, 'Kode captcha wajib diisi.')
    .max(8, 'Kode captcha maksimal 8 karakter.'),
  captchaId: z.string().min(1, 'Captcha belum siap. Muat ulang captcha.'),
});

export type LoginValues = z.infer<typeof loginSchema>;
