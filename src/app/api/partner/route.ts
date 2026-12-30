import { NextResponse } from 'next/server';
import { partnerKinds, partnerNeeds } from '@/data/partners';
import { dict } from '@/i18n/dict';
import { bad, sendToTeam, text } from '@/lib/email';

export async function POST(req: Request) {
  const b = await req.json().catch(() => null);
  if (!b || typeof b !== 'object') return bad('body');
  if (b.company) return NextResponse.json({ ok: true }); // honeypot

  const kind = partnerKinds.find((k) => k === b.kind);
  const needs = partnerNeeds.filter((k) => Array.isArray(b.needs) && b.needs.includes(k));
  const [name, business, phone] = [text(b.name, 120), text(b.business, 120), text(b.phone, 25)];
  if (!kind || !name || !business || phone.replace(/\D/g, '').length < 8) return bad('fields');

  const t = dict.es.partners.form;
  return sendToTeam(`Cabo Hosted, socio: ${business.replace(/\s+/g, ' ')}`, [
    ['Tipo', t.kinds[kind]], ['Negocio', business], ['Nombre', name], ['WhatsApp', phone],
    ['Le interesa', needs.map((n) => t.needs[n]).join(', ') || 'No indicó'],
    ['Cantidad y frecuencia', text(b.volume, 200) || 'No indicó'], ['Notas', text(b.notes, 2000) || 'Ninguna'],
    ['Idioma', b.lang === 'es' ? 'Español' : 'Inglés'],
  ]);
}
