import { NextResponse } from 'next/server';

export class ApiError extends Error {
  constructor(status, code, message, fields) {
    super(message);
    this.status = status;
    this.code = code;
    this.fields = fields;
  }
}

export function ok(data, { status = 200, meta } = {}) {
  return NextResponse.json({ success: true, data, ...(meta && { meta }) }, { status });
}

export function gagal(status, code, message, fields) {
  return NextResponse.json(
    { success: false, error: { code, message, ...(fields && { fields }) } },
    { status },
  );
}

// Kode error PostgreSQL ke HTTP (PRD §12.1). Detail teknis hanya di log server.
const ERROR_PG = {
  23502: [400, 'VALIDATION_ERROR', 'Ada data wajib yang belum diisi.'],
  23514: [400, 'VALIDATION_ERROR', 'Data tidak memenuhi aturan yang berlaku.'],
  23505: [409, 'CONFLICT', 'Data sudah terdaftar.'],
  23503: [409, 'CONFLICT', 'Data masih terhubung dengan data lain.'],
};

export function handler(fn) {
  return async (request, context) => {
    try {
      return await fn(request, context);
    } catch (error) {
      if (error instanceof ApiError) {
        return gagal(error.status, error.code, error.message, error.fields);
      }
      console.error(error);
      const pemetaan = ERROR_PG[error?.code];
      if (pemetaan) return gagal(...pemetaan);
      return gagal(500, 'INTERNAL_ERROR', 'Terjadi kesalahan. Coba lagi beberapa saat lagi.');
    }
  };
}

export async function bacaJson(request) {
  try {
    const body = await request.json();
    if (body && typeof body === 'object' && !Array.isArray(body)) return body;
  } catch {
    // jatuh ke error di bawah
  }
  throw new ApiError(400, 'VALIDATION_ERROR', 'Body request harus berupa JSON.');
}
