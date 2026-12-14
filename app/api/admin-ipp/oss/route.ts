import { requestOss } from '@/services/oss.service';

export function GET(request: Request) {
  return requestOss({ method: 'GET', signal: request.signal });
}
