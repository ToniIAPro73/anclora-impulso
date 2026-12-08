# Centralized Anclora Identity logout — Spec v1

## Context

Impulso already exposes `POST /api/auth/anclora-identity/logout`. The endpoint revokes the local server session and
returns the Identity end-session URL, but the dashboard logout action only calls the legacy local logout path. The
Identity client registry also omits Impulso's post-logout return URI. Impulso's OIDC callback is hosted on the API
domain while its UI is hosted separately, so the return origin must be configured explicitly.

## Requirements

- Explicit logout with Anclora Identity enabled revokes the local session, clears local browser state, then navigates
  through the Identity end-session endpoint.
- The logout return URI is the frontend origin root, explicitly registered as OIDC `post_logout_redirect_uris`.
- Network or Identity logout failure still clears local state and returns the user to the local login page.
- Automatic handling of rejected sessions remains local-only and does not sign out unrelated Identity sessions.
- Keep Impulso's production pilot/activation flags unchanged. This work must not grant access, alter QA memberships,
  or activate Identity in production.
- Preserve the direct-access pattern: local accounts and product authorization remain local; Identity uses Authorization
  Code + PKCE, state and nonce; privileged access is not inferred from email or Identity platform claims.

## Acceptance criteria

- Frontend tests prove explicit logout calls the central endpoint when enabled and falls back locally when unavailable.
- Backend OIDC E2E proves local session revocation and emits a registered root post-logout URI.
- Identity client registry tests prove the configured Impulso frontend origin is registered for post-logout and missing
  configuration fails closed.
- No production activation setting or user membership changes.
