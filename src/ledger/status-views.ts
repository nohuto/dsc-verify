// nothing here may write

import { readSettings } from './guild-settings';
import { selectMember } from './member-intents';
import type { Store } from './sqlite';
import { selectOne } from './sqlite';

export type MemberStatus = {
  readonly desiredRole: string | null;
  readonly sessionState: string | null;
  readonly latestRoleJob: {
    readonly kind: string;
    readonly state: string;
    readonly result: string | null;
  } | null;
};

export function readMemberStatus(
  store: Store,
  userId: string,
  nowMs: number,
): MemberStatus {
  const member = selectMember(store, userId);
  const session = selectOne<{ state: string }>(
    store,
    // cleanup can run up to an hour after a session expired
    `SELECT CASE WHEN expires_at <= ? AND state IN ('awaiting_oauth', 'awaiting_challenge', 'validating')
       THEN 'expired' ELSE state END AS state
     FROM sessions WHERE user_id = ? ORDER BY created_at DESC LIMIT 1`,
    nowMs,
    userId,
  );
  const job = selectOne<{ kind: string; state: string; result: string | null }>(
    store,
    `SELECT kind, state, result FROM jobs
     WHERE user_id = ? AND kind IN ('grant', 'remove', 'reconcile')
     ORDER BY created_at DESC LIMIT 1`,
    userId,
  );
  return {
    desiredRole: member?.desired_role ?? null,
    sessionState: session?.state ?? null,
    latestRoleJob: job ?? null,
  };
}

export type ConfigurationStatus = {
  readonly paused: boolean;
  readonly pauseReason: string | null;
  readonly queuedJobs: number;
  readonly unresolvedJobs: number;
  readonly unresolvedLogEvents: number;
  readonly panelConfigured: boolean;
};

export function readConfigurationStatus(store: Store): ConfigurationStatus {
  const settings = readSettings(store);
  const jobs = selectOne<{
    queued: number;
    unresolved: number;
  }>(
    store,
    `SELECT count(*) FILTER (WHERE state IN ('queued', 'running')) AS queued,
       count(*) FILTER (WHERE state = 'unresolved') AS unresolved
     FROM jobs`,
  );
  const logs = selectOne<{ total: number }>(
    store,
    `SELECT count(*) AS total FROM audit_events WHERE delivery_state = 'unresolved'`,
  );
  return {
    paused: settings.paused !== 0,
    pauseReason: settings.pause_reason,
    queuedJobs: jobs?.queued ?? 0,
    unresolvedJobs: jobs?.unresolved ?? 0,
    unresolvedLogEvents: logs?.total ?? 0,
    panelConfigured: settings.panel_message_id !== null,
  };
}
