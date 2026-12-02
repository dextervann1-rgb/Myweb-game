# Commercial readiness

## Implemented in this pass

- Added metadata base fallback, canonical URLs, Open Graph, Twitter summary metadata, manifest, icons, and dark theme color declarations.
- Added crawlable `/privacy` and `/terms` routes covering local storage, optional wallets and public Base blockchain records, the absence of an account-deletion workflow, and the need for external review.
- Updated SurvivalRun so timer expiry is an explicit timeout mistake, not an implicit Scout choice. Timer cleanup is stable and the interval no longer churns on every state update.
- Improved wallet UX with an actionable missing-connector path and safe mapped errors. Score submission now stops off Base Mainnet and offers a chain switch when the wallet supports it; offline play remains independent.
- Added a versioned service-worker cache with stale-cache cleanup and an explicit `/offline.html` navigation fallback.

## External blockers before commercial launch

- Obtain external legal review for privacy, terms, consumer protection, jurisdictional requirements, age/ratings, and any crypto or fee disclosures.
- Obtain smart-contract/security review and confirm the deployed contract address, fee behavior, ownership, and upgrade/admin controls.
- Complete platform, wallet-provider, Base ecosystem, and app-store policy review, including disclosures around public blockchain data and irreversible transactions.
- Set `NEXT_PUBLIC_SITE_URL` to the production HTTPS origin before release so canonical and social URLs resolve to the real domain.
- Complete production monitoring, support/contact operations, analytics consent decisions, and final content/brand approval.
