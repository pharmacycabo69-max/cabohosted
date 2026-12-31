/**
 * Card payment runs on the group's central system, the same one the stores use. It keeps
 * the Stripe keys, checks the total against its own copy of the approved prices, holds the
 * amount on the card and emails the team, who charge it after confirming with the guest.
 * This site has no payment keys. Turning payment on or off is done there.
 */
const CORE = `${process.env.PAY_CORE_URL ?? 'https://pharmacy-inventory-core.vercel.app'}/api/v1/packages`;

async function call(query: string, init?: RequestInit): Promise<{ status: number; data: Record<string, unknown> }> {
  try {
    const res = await fetch(CORE + query, { ...init, cache: 'no-store', signal: AbortSignal.timeout(12_000) });
    return { status: res.status, data: await res.json() };
  } catch {
    return { status: 502, data: {} };
  }
}

export const cardEnabled = async () => (await call('')).data.enabled === true;

export const openPayment = (order: object) => call('', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(order) });

/** What Stripe says about an order, or null while it is not complete. */
export async function heldOrder(id: unknown): Promise<{ ref: string; total: number } | null> {
  if (typeof id !== 'string' || !id) return null;
  const { status, data } = await call(`?session_id=${encodeURIComponent(id)}`);
  return status === 200 && typeof data.ref === 'string' ? { ref: data.ref, total: Number(data.total) } : null;
}
