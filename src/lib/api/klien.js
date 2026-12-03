// Pemanggil Route Handler dari Client Component. 401 → login (design.md §13 aturan umum).
export async function panggilApi(url, { method = 'GET', body } = {}) {
  let res;
  try {
    res = await fetch(url, {
      method,
      headers: body ? { 'Content-Type': 'application/json' } : undefined,
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch {
    return { ok: false, status: 0, error: { message: 'Tidak dapat terhubung. Coba lagi.' } };
  }
  if (res.status === 401) {
    window.location.href = `/login?pesan=sesi&next=${encodeURIComponent(window.location.pathname + window.location.search)}`;
    return { ok: false, status: 401, error: { message: 'Sesi berakhir, silakan masuk kembali.' } };
  }
  const json = await res.json().catch(() => null);
  if (res.ok && json?.success) return { ok: true, status: res.status, data: json.data, meta: json.meta };
  const error = json?.error ?? {};
  return {
    ok: false,
    status: res.status,
    error: { ...error, message: res.status >= 500 || !error.message ? 'Terjadi kesalahan. Coba lagi beberapa saat lagi.' : error.message },
  };
}
