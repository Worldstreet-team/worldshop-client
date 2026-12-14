import { useCallback } from 'react';
import { useQuery } from '@tanstack/react-query';
import { api } from '@/shared/lib/api';
import type { ApiResponse } from '@/shared/types/common.types';
import { MINUTE } from '@/app/providers/QueryProvider';
import { currencyOf, formatMoney } from '@/shared/utils/currency';

type UsdRates = { base: 'USD'; rates: Record<string, number>; updatedAt: string };

const usd = (minor: number) => `$${(minor / 100).toFixed(2)}`;

export function useLocalMoney(country: string | null | undefined) {
  const currency = currencyOf(country);
  const local = currency !== 'USD';

  const { data } = useQuery({
    queryKey: ['fx', 'usd'],
    queryFn: () => api.get<ApiResponse<UsdRates>>('/fx/usd').then((r) => r.data),
    enabled: local,
    staleTime: 60 * MINUTE,
    retry: 1,
  });
  const rate = local ? data?.rates[currency] : undefined;

  const money = useCallback(
    (minor: number) => (rate ? `${formatMoney((minor / 100) * rate, currency)} (${usd(minor)})` : usd(minor)),
    [rate, currency],
  );

  const short = useCallback(
    (minor: number) => (rate ? formatMoney((minor / 100) * rate, currency) : usd(minor)),
    [rate, currency],
  );

  return {
    money,
    short,
    converted: !!rate,
    currency,
  };
}
