'use server';

import {
  registerMyko,
  type RegisterMykoInput,
} from '@/services/myko-auth.service';

export async function registerMykoAction(input: RegisterMykoInput) {
  return registerMyko(input);
}
