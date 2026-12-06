import { redirect } from 'next/navigation';

export function kembaliBilaMelampaui({ data, page, path, sp }) {
    if (page <= 1 || data.length > 0) return;
    const qs = new URLSearchParams();
    for (const [k, v] of Object.entries(sp ?? {})) {
        if (k === 'page') continue;
        const s = Array.isArray(v) ? v[0] : v;
        if (typeof s === 'string' && s !== '') qs.set(k, s);
    }
    const teks = qs.toString();
    redirect(teks ? `${path}?${teks}` : path);
}