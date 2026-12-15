import {
  cetakTiketAntrean,
  getCheckInAccess,
} from '@/services/antrian.service';

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const access = await getCheckInAccess();
  if (access.status !== null) {
    return Response.json(
      {
        success: false,
        message: 'Masuk sebagai petugas untuk mencetak tiket.',
      },
      { status: access.status },
    );
  }

  const { id } = await params;
  if (!/^[\w.-]{1,128}$/.test(id) || id === '.' || id === '..') {
    return Response.json(
      { success: false, message: 'ID tiket tidak valid.' },
      { status: 400 },
    );
  }

  return cetakTiketAntrean(id, access.authorization, request.signal);
}
