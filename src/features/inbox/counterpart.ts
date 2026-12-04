import type { ConversationSummary } from '@/features/chat/api';
import type { Role } from '@ws/features/negotiation/model';

export const counterpart = (c: ConversationSummary, role: Role) => (role === 'buyer' ? c.store.name : (c.buyer?.name ?? 'Buyer'));
