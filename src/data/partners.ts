/** Choices in the partner form. The key goes to the server; the labels live in dict.ts. */
export const partnerKinds = ['concierge', 'manager', 'host', 'planner', 'agency'] as const;
export const partnerNeeds = ['recurring', 'bags', 'card'] as const;
export type PartnerKind = (typeof partnerKinds)[number];
export type PartnerNeed = (typeof partnerNeeds)[number];
