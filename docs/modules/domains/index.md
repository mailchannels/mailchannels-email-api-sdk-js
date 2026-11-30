# 🌐 Domains

This module allows you to check a domain's email authentication, manage DKIM keys for secure email
delivery, and manage custom tracking domains.

## Methods

- [Check Domain](./check.md)
- [Create DKIM Key](./dkim-create.md)
- [List DKIM Keys](./dkim-list.md)
- [Update DKIM Key Status](./dkim-update-status.md)
- [Rotate DKIM Key](./dkim-rotate.md)
- [Create Custom Tracking Domain](./custom-tracking-create.md)
- [List Custom Tracking Domains](./custom-tracking-list.md)
- [Delete Custom Tracking Domain](./custom-tracking-delete.md)
- [Update Custom Tracking Domain](./custom-tracking-update.md)

## Type declarations

- [`Domains`](../../../src/modules/domains/index.ts)
- [`DomainsDkim`](../../../src/modules/domains/dkim.ts)
- [`DomainsCustomTracking`](../../../src/modules/domains/custom-tracking.ts)

**All type declarations**

**Response type declarations**

- [`ErrorResponse`](../../../src/types/responses.ts)
- [`DataResponse`](../../../src/types/responses.ts)
- [`SuccessResponse`](../../../src/types/responses.ts)

**Domain check type declarations**

- [`DomainsCheckDkim`](../../../src/types/domains/check.ts)
- [`DomainsCheckOptions`](../../../src/types/domains/check.ts)
- [`DomainsCheckVerdict`](../../../src/types/domains/check.ts)
- [`DomainsCheckResponse`](../../../src/types/domains/check.ts)

**Create DKIM Key type declarations**

- [`DomainsDkimCreateOptions`](../../../src/types/domains/dkim-create.ts)
- [`DomainsDkimKeyStatus`](../../../src/types/domains/dkim-create.ts)
- [`DomainsDkimKey`](../../../src/types/domains/dkim-create.ts)
- [`DomainsDkimCreateResponse`](../../../src/types/domains/dkim-create.ts)

**List DKIM Keys type declarations**

- [`DomainsDkimListOptions`](../../../src/types/domains/dkim-list.ts)
- [`Optional`](../../../src/types/domains/dkim-list.ts)
- [`DomainsDkimListResponse`](../../../src/types/domains/dkim-list.ts)

**Update DKIM Key type declarations**

- [`DomainsDkimUpdateStatusOptions`](../../../src/types/domains/dkim-update-status.ts)

**Rotate DKIM Key type declarations**

- [`DomainsDkimRotateOptions`](../../../src/types/domains/dkim-rotate.ts)
- [`DomainsDkimRotateResponse`](../../../src/types/domains/dkim-rotate.ts)

**Custom Tracking Domain type declarations**

- [`DomainsCustomTrackingScope`](../../../src/types/domains/custom-tracking-create.ts)
- [`DomainsCustomTrackingDomain`](../../../src/types/domains/custom-tracking-create.ts)
- [`DomainsCustomTrackingWithDnsSetupRequired`](../../../src/types/domains/custom-tracking-create.ts)

**Create Custom Tracking Domain type declarations**

- [`DomainsCustomTrackingDnsSetupRequired`](../../../src/types/domains/custom-tracking-create.ts)
- [`DomainsCustomTrackingCreateResponse`](../../../src/types/domains/custom-tracking-create.ts)

**List Custom Tracking Domains response type declarations**

- [`DomainsCustomTrackingListOptions`](../../../src/types/domains/custom-tracking-list.ts)
- [`DomainsCustomTrackingListResponse`](../../../src/types/domains/custom-tracking-list.ts)

**Update Custom Tracking Domain type declarations**

- [`DomainsCustomTrackingUpdateOptions`](../../../src/types/domains/custom-tracking-update.ts)
- [`DomainsCustomTrackingDnsSetupRequired`](../../../src/types/domains/custom-tracking-create.ts)
- [`DomainsCustomTrackingWithDnsSetupRequired`](../../../src/types/domains/custom-tracking-create.ts)
- [`DomainsCustomTrackingUpdateResponse`](../../../src/types/domains/custom-tracking-update.ts)
