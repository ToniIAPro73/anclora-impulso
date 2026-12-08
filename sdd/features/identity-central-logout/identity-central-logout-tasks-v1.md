# Centralized Anclora Identity logout — Tasks v1

- [x] Add failing frontend, backend OIDC E2E and Identity registry assertions.
- [x] Route explicit Impulso logout through Identity while preserving local cleanup on failure.
- [x] Register the explicitly configured Impulso frontend origin as the OIDC post-logout destination.
- [x] Run focused auth tests and the targeted project quality gates.
- [x] Deliver on `development`; do not change Impulso's production Identity activation flags.

## Validation notes

- Identity QA account lookup is read-only: `qa.impulso@anclora.local` is active, verified and password-enabled, with
  membership only in Impulso; `qa.nexus@anclora.local` is active only in Nexus. The declared Advisor QA principal
  `qa.advisor@anclora.local` is absent from Identity, and neither existing QA principal has Advisor membership.
- A browser login attempt reached the production Identity login page but did not complete a return to Advisor. No
  Advisor QA membership was granted and no Identity/production activation setting was changed.
- Impulso auth coverage passed locally against the isolated OIDC test provider; no production login or data mutation
  was used for this change.
