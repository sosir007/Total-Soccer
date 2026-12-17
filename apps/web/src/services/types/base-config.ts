import type { PaginationResult } from './common';

export type BaseConfigType =
  | 'confederations'
  | 'positions'
  | 'player-types'
  | 'potential-ranges'
  | 'ethnicities'
  | 'hair-colors'
  | 'preferred-feet'
  | 'cities';

export interface BaseConfigItem {
  id: string;
  uid?: string | null;
  code?: string | null;
  name?: string | null;
  group?: string | null;
  description?: string | null;
  enabled?: boolean | null;
  sortOrder: number;
  countryCount?: number;
  clubCount?: number;
  playerCount?: number;
  countryId?: string | null;
  country?: {
    id: string;
    uid?: string | null;
    name: string;
  } | null;
  createdAt?: string;
  updatedAt?: string;
}

export interface BaseConfigListParams {
  page?: number;
  pageSize?: number;
  keyword?: string;
}

export interface BaseConfigListResult extends PaginationResult<BaseConfigItem> {
  missingPlayerCount?: number;
}

export interface BaseConfigPayload {
  uid?: string;
  code?: string;
  name?: string;
  group?: string;
  description?: string;
  enabled?: boolean;
  sortOrder?: number;
  countryId?: string;
}
