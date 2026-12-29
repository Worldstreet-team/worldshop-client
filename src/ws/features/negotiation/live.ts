"use client";
import { useMutation, useQueries, useQuery, useQueryClient } from "@tanstack/react-query";
import { chatService, type ConversationSummary, type ConversationThread, type InboxSide } from "@/features/chat/api";
import { toApiError } from "@/shared/lib/api";
import { queryKeys } from "@/shared/lib/queryKeys";
import { listingPath } from "@ws/lib/data/repo";
import { kobo } from "@ws/lib/money";
import type { DealListing } from "./data";
import type { Message, Role, Thread } from "./model";

export const sideOf = (role: Role): InboxSide => (role === "buyer" ? "buying" : "selling");

const KEYS = {
  list: (side: InboxSide) => ["ws-chat", "list", side] as const,
  thread: (id: string) => ["ws-chat", "thread", id] as const,
};

export const hasNoStore = (error: unknown) => toApiError(error, "").statusCode === 403;

export function useConversations(role: Role, enabled: boolean) {
  return useQuery({
    queryKey: KEYS.list(sideOf(role)),
    queryFn: () => chatService.list({ side: sideOf(role), limit: 50 }).then((r) => r.data),
    enabled,
    retry: (count, error) => !hasNoStore(error) && count < 1,
    refetchInterval: (query) => (hasNoStore(query.state.error) ? false : 30_000),
  });
}

export function useThread(id: string | undefined, enabled: boolean) {
  return useQuery({
    queryKey: KEYS.thread(id ?? ""),
    queryFn: () => chatService.get(id as string).then((r) => r.data),
    enabled: enabled && Boolean(id),
    refetchInterval: 15_000,
  });
}

export const isOffer = (body: string | null | undefined) => /^Offer: /m.test(body ?? "");

export function useOfferIds(conversations: ConversationSummary[], enabled: boolean) {
  const unknown = enabled ? conversations.filter((c) => !isOffer(c.lastMessage?.body)) : [];
  const threads = useQueries({
    queries: unknown.map((c) => ({
      queryKey: KEYS.thread(c.id),
      queryFn: () => chatService.get(c.id).then((r) => r.data),
      staleTime: 60_000,
    })),
  });
  const ids = new Set(conversations.filter((c) => isOffer(c.lastMessage?.body)).map((c) => c.id));
  unknown.forEach((c, i) => {
    if (threads[i]?.data?.messages.some((m) => isOffer(m.body))) ids.add(c.id);
  });
  return { ids, pending: threads.some((t) => t.isPending) };
}

export function toThread(c: ConversationThread): Thread {
  const messages: Message[] = c.messages.map((m) => ({
    id: m.id,
    role: m.senderRole === "VENDOR" ? "seller" : "buyer",
    body: m.body,
    at: Date.parse(m.createdAt),
    read: Boolean(m.readAt),
  }));
  return { id: c.id, seller_id: c.storeId, messages };
}

export function listingFromConversation(c: ConversationSummary): DealListing | undefined {
  if (!c.listing) return undefined;
  const photo = (c.listing.images as Array<{ url?: string; key?: string }>)[0];
  const url = photo ? String(photo.url || photo.key || "") : "";
  return {
    id: c.listing.id,
    seller_id: c.store.id,
    price_minor: kobo(Math.round((c.listing.basePrice ?? 0) * 100)),
    qty: 1,
    status: "live",
    category_id: "other",
    title: c.listing.name,
    slug: c.listing.slug,
    shop_name: c.store.name,
    photo: url ? { url, alt: c.listing.name } : undefined,
  };
}

export const threadHref = (id: string) => `/inbox/${id}`;
export const listingHref = (l: Pick<DealListing, "id" | "slug">) => listingPath(l);

export function useSend(onStarted: (conversationId: string) => void) {
  const client = useQueryClient();
  return useMutation({
    mutationFn: async ({ conversationId, listingId, body }: { conversationId?: string; listingId?: string; body: string }) => {
      if (conversationId) {
        await chatService.send(conversationId, body);
        return conversationId;
      }
      if (!listingId) throw new Error("Choose a conversation first.");
      const started = await chatService.start({ listingId, message: body });
      return started.data.id;
    },
    onSuccess: (id, vars) => {
      void client.invalidateQueries({ queryKey: ["ws-chat"] });
      if (!vars.conversationId) onStarted(id);
    },
  });
}

export function useMarkRead() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => chatService.markRead(id),
    onSuccess: () => {
      void client.invalidateQueries({ queryKey: ["ws-chat", "list"] });
      void client.invalidateQueries({ queryKey: queryKeys.unreadCount() });
      void client.invalidateQueries({ queryKey: queryKeys.vendorDashboard() });
    },
  });
}

export function offerErrorText(err: unknown) {
  const { message, statusCode } = toApiError(err, "");
  if (statusCode === undefined && /network|timeout/i.test(message)) return "Your offer didn't send. Check your connection and try again.";
  if (!message || (statusCode ?? 0) >= 500) return "Your offer didn't send. Something went wrong on our side, so try again in a moment.";
  return `Your offer didn't send. ${message}`;
}

export const errorText = (err: unknown) => toApiError(err, "Your message didn't send. Try again.").message;
