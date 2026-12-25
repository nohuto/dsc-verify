// public browser and server contract, must stay free of server imports

export const VERIFICATION_STATES = [
  'awaiting_oauth',
  'awaiting_challenge',
  'validating',
  'grant_queued',
  'verified',
  'blocked',
  'expired',
  'cancelled',
] as const;

export type VerificationState = (typeof VERIFICATION_STATES)[number];

export const RESTART_HINT =
  'press "Verify" in Discord to get a new link and finish it in the same browser.';

export const STATE_MESSAGES: Readonly<Record<VerificationState, string>> = {
  awaiting_oauth: 'Sign in with the Discord account you use on this server.',
  awaiting_challenge: 'Your account is confirmed, one browser check is left.',
  validating: 'This takes a few seconds.',
  grant_queued: 'You passed, your role is being added, this can take a moment.',
  verified:
    'Your role is added, you can close this page and go back to Discord.',
  blocked:
    "This verification can't continue, if you think that's a mistake, contact staff through 'Help' below.",
  expired: `This verification has expired, ${RESTART_HINT}`,
  cancelled: `This verification was cancelled, ${RESTART_HINT}`,
};

export const OAUTH_FAILED_MESSAGE =
  "Discord sign-in didn't finish, you can try again.";

export const PUBLIC_CODES = [
  'wrong_account',
  'oauth_denied',
  'oauth_failed',
  'challenge_failed',
  'challenge_unavailable',
  'rate_limited',
  'restart_required',
  'invalid_request',
  'forbidden',
  'not_found',
  'unavailable',
] as const;

export type PublicCode = (typeof PUBLIC_CODES)[number];

export type TurnstileChallenge = {
  readonly siteKey: string;
  readonly action: string;
  readonly cdata: string;
};

export type StatusResponse = {
  readonly state: VerificationState;
  readonly message: string;
  readonly code?: PublicCode;
  readonly retryAfterSeconds?: number;
  readonly expiresAt?: string;
  readonly csrfToken?: string;
  readonly challenge?: TurnstileChallenge;
};

export type ErrorResponse = {
  readonly code: PublicCode;
  readonly message: string;
  readonly retryAfterSeconds?: number;
};

export const CSRF_HEADER = 'x-verify-csrf';
export const ENTRY_FRAGMENT_KEY = 'v';
export const SIGN_IN_FAILED_FRAGMENT = '#sign-in-failed';
export const DISCORD_AUTHORIZE_URL = 'https://discord.com/oauth2/authorize';

export const ROUTES = {
  session: '/api/session',
  verify: '/api/verify',
  oauthStart: '/oauth/start',
  oauthCallback: '/oauth/callback',
  interactions: '/discord/interactions',
  health: '/health',
  source: '/source',
  support: '/support',
} as const;
