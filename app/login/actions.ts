'use server';

import { getCaptcha, type Captcha } from '@/services/auth.service';

export type CaptchaActionResult =
  | { ok: true; captcha: Captcha }
  | { ok: false; message: string };

export async function fetchCaptchaAction(): Promise<CaptchaActionResult> {
  try {
    return { ok: true, captcha: await getCaptcha() };
  } catch (error) {
    return {
      ok: false,
      message:
        error instanceof Error ? error.message : 'Gagal memuat captcha.',
    };
  }
}
