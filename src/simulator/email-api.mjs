import { randomBytes, randomUUID } from "node:crypto";

const MAX_WEBHOOK_ENDPOINT_LENGTH = 8000;
const SIMULATOR_SIGNING_KEY_ID = "simulator-default";
const JSON_HEADERS = {
  "content-type": "application/json"
};

const currentTimestamp = () => new Date().toISOString();

const createId = prefix => `${prefix}_${randomBytes(6).toString("hex")}`;

const clone = value => JSON.parse(JSON.stringify(value));

const readBody = async (request) => {
  const chunks = [];
  for await (const chunk of request) {
    chunks.push(chunk);
  }

  if (!chunks.length) return null;
  const raw = Buffer.concat(chunks).toString("utf8");
  if (!raw) return null;
  return JSON.parse(raw);
};

const sendJson = (response, statusCode, body) => {
  response.writeHead(statusCode, JSON_HEADERS);
  response.end(JSON.stringify(body));
};

const sendNoContent = (response) => {
  response.writeHead(204);
  response.end();
};

const sendText = (response, statusCode, message) => {
  response.writeHead(statusCode, { "content-type": "text/plain; charset=utf-8" });
  response.end(message);
};

const getArrayQuery = (url, name) => {
  const directValues = url.searchParams.getAll(name).flatMap(value => value.split(","));
  return directValues.map(value => value.trim()).filter(Boolean);
};

const renderTemplate = (value, data = {}) => value.replace(/\{\{\s*([^}\s]+)\s*\}\}/g, (_, key) => {
  const replacement = data[key];
  return replacement === undefined || replacement === null ? "" : String(replacement);
});

const buildRenderedMessage = (payload, personalization) => {
  const recipientList = (personalization.to || []).map(recipient => recipient.email).join(", ");
  const subject = personalization.subject || payload.subject;
  const templateData = {
    ...(payload.personalizations?.[0]?.dynamic_template_data || {}),
    ...(personalization.dynamic_template_data || {})
  };

  const content = (payload.content || [])
    .map(item => renderTemplate(item.value, templateData))
    .join("\n\n");

  return [
    `From: ${personalization.from?.email || payload.from?.email || "sender@example.com"}`,
    `To: ${recipientList}`,
    `Subject: ${subject}`,
    "",
    content
  ].join("\n");
};

const captureMessages = (payload, personalizations, requestId, scopeHandle, status) => {
  const timestamp = currentTimestamp();

  return personalizations.map((personalization) => {
    const to = (personalization.to || []).map(recipient => recipient.email);
    const cc = (personalization.cc || []).map(recipient => recipient.email);
    const bcc = (personalization.bcc || []).map(recipient => recipient.email);

    return {
      bcc,
      cc,
      content: (payload.content || []).map(({ type, value }) => ({ type, value })),
      recipientCount: to.length + cc.length + bcc.length,
      requestId,
      scopeHandle,
      status,
      subject: personalization.subject ?? payload.subject ?? "",
      timestamp,
      to
    };
  });
};

const createMetricsBuckets = count => [{
  count,
  period_start: currentTimestamp()
}];

const createAccountState = apiKey => ({
  apiKey,
  customerHandle: createId("customer"),
  limit: { sends: 100000 },
  customTrackingDomains: [],
  dkimKeysByDomain: new Map(),
  messages: [],
  subAccounts: new Map(),
  suppressionEntries: [],
  webhookBatches: [],
  webhookFailureThresholds: new Map(),
  webhooks: new Set(),
  webhookSigningKeys: new Map([
    [SIMULATOR_SIGNING_KEY_ID, "SIMULATOR_PUBLIC_SIGNING_KEY"]
  ]),
  nextIds: {
    apiKey: 1,
    batch: 1,
    smtpPassword: 1,
    subAccount: 1
  }
});

const createSubAccount = (account, companyName, handle) => ({
  apiKeys: [],
  company_name: companyName,
  enabled: true,
  handle: handle || `subaccount${account.nextIds.subAccount++}`,
  limit: null,
  smtpPasswords: [],
  usage: 0
});

const toDkimDnsRecord = (selector, domain, value) => ({
  name: `${selector}._domainkey.${domain}`,
  type: "TXT",
  value: `v=DKIM1; k=rsa; p=${value}`
});

const createDkimKey = (domain, selector, overrides = {}) => {
  const publicKey = Buffer.from(`${domain}:${selector}:public-key`).toString("base64");
  return {
    algorithm: "rsa",
    created_at: currentTimestamp(),
    dkim_dns_records: [toDkimDnsRecord(selector, domain, publicKey)],
    domain,
    gracePeriodExpiresAt: null,
    key_length: 2048,
    public_key: publicKey,
    retiresAt: null,
    selector,
    status: "active",
    status_modified_at: currentTimestamp(),
    ...overrides
  };
};

const listDkimKeys = (account, domain) => account.dkimKeysByDomain.get(domain) || [];

const createCustomTrackingDomain = ({ hostname, name, scope, status = "active" }) => ({
  created_at: currentTimestamp(),
  hostname,
  name,
  scope,
  status
});

const findCustomTrackingDomain = (account, hostname, scope) => {
  return account.customTrackingDomains.find(
    domain => domain.hostname === hostname && domain.scope === scope
  );
};

const recordWebhookBatch = (
  account,
  webhook,
  eventCount,
  status = "2xx_response",
  statusCode = 200
) => {
  account.webhookBatches.unshift({
    batch_id: account.nextIds.batch++,
    created_at: currentTimestamp(),
    customer_handle: account.customerHandle,
    duration: {
      unit: "milliseconds",
      value: 25
    },
    event_count: eventCount,
    status,
    status_code: statusCode,
    webhook
  });
};

const collectMessages = (account, filters = {}) => {
  return account.messages.filter((message) => {
    if (message.status === "queued") return false;
    if (filters.campaignId && message.campaignId !== filters.campaignId) return false;
    if (
      filters.scopeHandle !== undefined
      && message.scopeHandle !== filters.scopeHandle
    ) return false;
    return true;
  });
};

const summarizeMessages = messages => ({
  bounced: messages.reduce((total, message) => total + message.bounced, 0),
  complained: messages.reduce((total, message) => total + message.complained, 0),
  click: messages.reduce((total, message) => total + message.click, 0),
  clickTrackingDelivered:
    messages.reduce((total, message) => total + message.clickTrackingDelivered, 0),
  delivered: messages.reduce((total, message) => total + message.delivered, 0),
  dropped: messages.reduce((total, message) => total + message.dropped, 0),
  open: messages.reduce((total, message) => total + message.open, 0),
  openTrackingDelivered:
    messages.reduce((total, message) => total + message.openTrackingDelivered, 0),
  processed: messages.reduce((total, message) => total + message.processed, 0),
  unsubscribeDelivered:
    messages.reduce((total, message) => total + message.unsubscribeDelivered, 0),
  unsubscribed: messages.reduce((total, message) => total + message.unsubscribed, 0)
});

const createScope = () => ({
  account: null,
  handle: null,
  type: "parent"
});

export const createEmailApiHandler = ({ logRequests = true } = {}) => {
  const accounts = new Map();
  const apiKeyScopes = new Map();

  const ensureParentScope = (apiKey) => {
    if (apiKeyScopes.has(apiKey)) {
      return apiKeyScopes.get(apiKey);
    }

    const account = createAccountState(apiKey);
    accounts.set(account.customerHandle, account);

    const scope = createScope();
    scope.account = account;
    apiKeyScopes.set(apiKey, scope);
    return scope;
  };

  const resolveScope = (apiKey) => {
    const scope = ensureParentScope(apiKey);
    return {
      account: scope.account,
      scopeHandle: scope.handle,
      credential: scope.credential
    };
  };

  const notFound = response => sendJson(response, 404, { error: "Not Found" });

  const handler = async (request, response) => {
    try {
      const method = request.method || "GET";
      const url = new URL(request.url || "/", `http://${request.headers.host || "localhost"}`);

      if (logRequests) {
        console.info("[Simulator]", `${method} ${url.pathname}`);
      }

      const publicPaths = ["/tx/v1/webhook/public-key"];
      const requiresApiKey = !publicPaths.includes(url.pathname);

      const apiKey = request.headers["x-api-key"];
      if (requiresApiKey && (typeof apiKey !== "string" || !apiKey)) {
        sendJson(response, 401, { error: "Missing X-API-Key header." });
        return;
      }

      const { account, scopeHandle, credential: scopedKey } = resolveScope(apiKey);
      if (requiresApiKey && scopedKey?.enabled === false) {
        sendJson(response, 403, { error: "API key is disabled." });
        return;
      }

      const body = await readBody(request).catch(() => undefined);
      if (body === undefined) {
        sendJson(response, 400, { error: "Invalid JSON request body." });
        return;
      }

      if (method === "POST" && url.pathname === "/tx/v1/send") {
        const requestId = createId("request");
        const personalizations = body?.personalizations || [];
        const eventCount = personalizations.length;

        if (url.searchParams.get("dry-run") === "true") {
          sendJson(response, 200, {
            data: personalizations.map(
              personalization => buildRenderedMessage(body, personalization)
            ),
            request_id: requestId
          });
          return;
        }

        const messages = captureMessages(body, personalizations, requestId, scopeHandle, "sent");
        const results = messages.map((message, index) => {
          const messageId = `<${randomUUID()}@simulator.mailchannels.local>`;

          account.messages.push({
            ...message,
            bounced: 0,
            campaignId: body?.campaign_id || "uncategorized",
            complained: 0,
            click: body?.tracking_settings?.click_tracking?.enable ? 1 : 0,
            clickTrackingDelivered: body?.tracking_settings?.click_tracking?.enable ? 1 : 0,
            delivered: 1,
            dropped: 0,
            open: body?.tracking_settings?.open_tracking?.enable ? 1 : 0,
            openTrackingDelivered: body?.tracking_settings?.open_tracking?.enable ? 1 : 0,
            processed: 1,
            unsubscribeDelivered: body?.transactional === false ? 1 : 0,
            unsubscribed: 0
          });

          if (scopeHandle) {
            const subAccount = account.subAccounts.get(scopeHandle);
            if (subAccount) {
              subAccount.usage += 1;
            }
          }

          return {
            index,
            message_id: messageId,
            status: "sent"
          };
        });

        for (const webhook of account.webhooks) {
          recordWebhookBatch(account, webhook, eventCount);
        }

        sendJson(response, 202, {
          request_id: requestId,
          results
        });
        return;
      }

      if (method === "POST" && url.pathname === "/tx/v1/send-async") {
        const requestId = createId("request");
        const personalizations = Array.isArray(body?.personalizations) ? body.personalizations : [];
        const messages = captureMessages(body, personalizations, requestId, scopeHandle, "queued");
        for (const message of messages) {
          account.messages.push(message);
        }

        for (const webhook of account.webhooks) {
          recordWebhookBatch(account, webhook, messages.length);
        }

        sendJson(response, 202, {
          queued_at: currentTimestamp(),
          request_id: requestId
        });
        return;
      }

      if (method === "POST" && url.pathname === "/tx/v1/check-domain") {
        const domain = body?.domain || "example.com";
        const dkimSettings = body?.dkim_settings?.length
          ? body.dkim_settings
          : listDkimKeys(account, domain).map(key => ({
            dkim_domain: key.domain,
            dkim_selector: key.selector
          }));

        sendJson(response, 200, {
          check_results: {
            dkim: dkimSettings.map(setting => ({
              dkim_domain: setting.dkim_domain || domain,
              dkim_key_status: setting.dkim_private_key
                ? "provided"
                : (
                  listDkimKeys(account, setting.dkim_domain || domain)
                    .find(key => key.selector === setting.dkim_selector)?.status || "active"
                ),
              dkim_selector: setting.dkim_selector || "default",
              verdict: "passed"
            })),
            domain_lockdown: {
              verdict: "passed"
            },
            sender_domain: {
              a: { verdict: "passed" },
              mx: { verdict: "passed" },
              verdict: "passed"
            },
            spf: {
              verdict: "passed",
              spfRecord: "v=spf1 a mx include:relay.mailchannels.local ~all"
            }
          }
        });
        return;
      }

      const dkimCollectionMatch = url.pathname.match(/^\/tx\/v1\/domains\/([^/]+)\/dkim-keys$/);
      if (dkimCollectionMatch) {
        const [, domain] = dkimCollectionMatch;

        if (method === "POST") {
          const key = createDkimKey(domain, body?.selector || createId("selector"), {
            algorithm: body?.algorithm || "rsa",
            key_length: body?.key_length || 2048
          });

          account.dkimKeysByDomain.set(domain, [...listDkimKeys(account, domain), key]);
          sendJson(response, 201, key);
          return;
        }

        if (method === "GET") {
          const selector = url.searchParams.get("selector");
          const status = url.searchParams.get("status");
          const offset = Number(url.searchParams.get("offset") || "0");
          const limit = Number(url.searchParams.get("limit") || "10");

          let keys = listDkimKeys(account, domain);
          if (selector) {
            keys = keys.filter(key => key.selector === selector);
          }
          if (status) {
            keys = keys.filter(key => key.status === status);
          }

          sendJson(response, 200, {
            keys: keys.slice(offset, offset + limit)
          });
          return;
        }
      }

      const rotateDkimMatch = url.pathname.match(
        /^\/tx\/v1\/domains\/([^/]+)\/dkim-keys\/([^/]+)\/rotate$/
      );
      if (rotateDkimMatch && method === "POST") {
        const [, domain, selector] = rotateDkimMatch;
        const keys = listDkimKeys(account, domain);
        const targetKey = keys.find(key => key.selector === selector);
        if (!targetKey) {
          sendJson(response, 404, { error: "Specified key pair not found." });
          return;
        }

        targetKey.status = "rotated";
        targetKey.status_modified_at = currentTimestamp();
        targetKey.gracePeriodExpiresAt = new Date(
          Date.now() + 7 * 24 * 60 * 60 * 1000
        ).toISOString();
        targetKey.retiresAt = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString();

        const newKey = createDkimKey(domain, body?.new_key?.selector || createId("selector"));
        account.dkimKeysByDomain.set(domain, [...keys, newKey]);

        sendJson(response, 201, {
          new_key: newKey,
          rotated_key: targetKey
        });
        return;
      }

      const dkimItemMatch = url.pathname.match(/^\/tx\/v1\/domains\/([^/]+)\/dkim-keys\/([^/]+)$/);
      if (dkimItemMatch && method === "PATCH") {
        const [, domain, selector] = dkimItemMatch;
        const targetKey = listDkimKeys(account, domain).find(key => key.selector === selector);
        if (!targetKey) {
          sendJson(response, 404, { error: "Specified key pair not found." });
          return;
        }

        targetKey.status = body?.status || targetKey.status;
        targetKey.status_modified_at = currentTimestamp();
        sendNoContent(response);
        return;
      }

      if (url.pathname === "/tx/v1/custom-tracking-domains") {
        if (method === "POST") {
          const { hostname, name, scope } = body || {};
          if (!hostname || !name || !scope) {
            sendJson(response, 400, { error: "Invalid request body." });
            return;
          }

          const hasDuplicateName = account.customTrackingDomains.some(
            domain => domain.name === name
          );
          const hasDuplicateHostnameAndScope = Boolean(
            findCustomTrackingDomain(account, hostname, scope)
          );
          if (hasDuplicateName || hasDuplicateHostnameAndScope) {
            sendJson(response, 409, { error: "Custom tracking domain already exists." });
            return;
          }

          const domain = createCustomTrackingDomain({ hostname, name, scope });
          account.customTrackingDomains.push(domain);
          sendJson(response, 201, clone(domain));
          return;
        }

        if (method === "GET") {
          const name = url.searchParams.get("name");
          const status = url.searchParams.get("status");
          const scope = url.searchParams.get("scope");
          const offset = Number(url.searchParams.get("offset") || "0");
          const limit = Number(url.searchParams.get("limit") || "100");

          let domains = account.customTrackingDomains;
          if (name) {
            domains = domains.filter(domain => domain.name === name);
          }
          if (status) {
            domains = domains.filter(domain => domain.status === status);
          }
          if (scope) {
            domains = domains.filter(domain => domain.scope === scope);
          }

          sendJson(response, 200, {
            custom_tracking_domains: clone(domains.slice(offset, offset + limit)),
            total: domains.length
          });
          return;
        }
      }

      const customTrackingDomainMatch = url.pathname.match(
        /^\/tx\/v1\/custom-tracking-domains\/([^/]+)\/([^/]+)$/
      );
      if (customTrackingDomainMatch) {
        const [, hostname, scope] = customTrackingDomainMatch;
        const targetDomain = findCustomTrackingDomain(account, hostname, scope);

        if (!targetDomain) {
          sendJson(response, 404, {
            error:
              `Custom tracking domain for hostname '${hostname}' and scope '${scope}' not found.`
          });
          return;
        }

        if (method === "PATCH") {
          if (body?.name) {
            const hasDuplicateName = account.customTrackingDomains.some(
              domain => domain !== targetDomain && domain.name === body.name
            );
            if (hasDuplicateName) {
              sendJson(response, 409, { error: "Name already used by another domain." });
              return;
            }

            targetDomain.name = body.name;
          }

          if (body?.status) {
            targetDomain.status = body.status;
          }

          sendJson(response, 200, clone(targetDomain));
          return;
        }

        if (method === "DELETE") {
          account.customTrackingDomains = account.customTrackingDomains.filter(
            domain => domain !== targetDomain
          );
          sendNoContent(response);
          return;
        }
      }

      if (url.pathname === "/tx/v1/webhook" && method === "POST") {
        const endpoint = url.searchParams.get("endpoint");
        if (!endpoint) {
          sendJson(response, 400, { error: "Missing endpoint query parameter." });
          return;
        }

        if (endpoint.length > MAX_WEBHOOK_ENDPOINT_LENGTH) {
          sendJson(response, 400, {
            error: `Endpoint exceeds ${MAX_WEBHOOK_ENDPOINT_LENGTH} characters.`
          });
          return;
        }

        if (account.webhooks.has(endpoint)) {
          sendJson(response, 409, { error: "Webhook already enrolled." });
          return;
        }

        const failureThreshold = body?.failure_threshold;
        if (
          failureThreshold != null && (!Number.isInteger(failureThreshold) || failureThreshold < 0)
        ) {
          sendJson(response, 400, { error: "failure_threshold must be an integer of 0 or more." });
          return;
        }

        account.webhooks.add(endpoint);
        if (failureThreshold) {
          account.webhookFailureThresholds.set(endpoint, failureThreshold);
        }

        sendNoContent(response);
        return;
      }

      if (url.pathname === "/tx/v1/webhook" && method === "GET") {
        sendJson(response, 200, Array.from(account.webhooks, webhook => ({
          webhook,
          failure_threshold: account.webhookFailureThresholds.get(webhook)
        })));
        return;
      }

      if (
        (url.pathname === "/tx/v1/webhook" && method === "PATCH")
        || (url.pathname === "/tx/v1/webhook/failure-threshold" && method === "DELETE")
      ) {
        const endpoint = url.searchParams.get("endpoint");
        if (!endpoint) {
          sendJson(response, 400, { error: "Missing endpoint query parameter." });
          return;
        }

        if (method === "PATCH" && endpoint.length > MAX_WEBHOOK_ENDPOINT_LENGTH) {
          sendJson(response, 400, {
            error: `Endpoint exceeds ${MAX_WEBHOOK_ENDPOINT_LENGTH} characters.`
          });
          return;
        }

        if (!account.webhooks.has(endpoint)) {
          sendJson(response, 404, { error: "Webhook not found." });
          return;
        }

        if (method === "PATCH") {
          const failureThreshold = body?.failure_threshold;
          if (!Number.isInteger(failureThreshold) || failureThreshold < 1) {
            sendJson(response, 400, {
              error: "failure_threshold must be an integer of 1 or more."
            });
            return;
          }

          account.webhookFailureThresholds.set(endpoint, failureThreshold);
        }
        else {
          account.webhookFailureThresholds.delete(endpoint);
        }

        sendNoContent(response);
        return;
      }

      if (url.pathname === "/tx/v1/webhook" && method === "DELETE") {
        account.webhooks.clear();
        account.webhookFailureThresholds.clear();
        sendNoContent(response);
        return;
      }

      if (url.pathname === "/tx/v1/webhook/public-key" && method === "GET") {
        const id = url.searchParams.get("id") || SIMULATOR_SIGNING_KEY_ID;
        const key = account.webhookSigningKeys.get(id) || "SIMULATOR_PUBLIC_SIGNING_KEY";
        account.webhookSigningKeys.set(id, key);
        sendJson(response, 200, { id, key });
        return;
      }

      if (url.pathname === "/tx/v1/webhook/validate" && method === "POST") {
        if (!account.webhooks.size) {
          sendJson(response, 404, { error: "No webhooks found for the account." });
          return;
        }

        const results = Array.from(account.webhooks).map((webhook) => {
          recordWebhookBatch(account, webhook, 1);
          return {
            result: "passed",
            webhook,
            response: {
              body: "simulated validation ok",
              status: 200
            }
          };
        });

        sendJson(response, 200, {
          all_passed: true,
          results
        });
        return;
      }

      if (url.pathname === "/tx/v1/webhook-batch" && method === "GET") {
        const createdAfter = url.searchParams.get("created_after");
        const createdBefore = url.searchParams.get("created_before");
        const statuses = getArrayQuery(url, "statuses");
        const webhook = url.searchParams.get("webhook");
        const limit = Number(url.searchParams.get("limit") || "500");
        const offset = Number(url.searchParams.get("offset") || "0");

        const batches = account.webhookBatches.filter((batch) => {
          if (createdAfter && batch.created_at < createdAfter) return false;
          if (createdBefore && batch.created_at >= createdBefore) return false;
          if (webhook && batch.webhook !== webhook) return false;
          if (statuses.length) {
            const normalizedStatuses = statuses.map(
              status => `${status}_response`.replace("no_response_response", "no_response")
            );
            if (!normalizedStatuses.includes(batch.status)) return false;
          }
          return true;
        });

        sendJson(response, 200, {
          webhook_batches: batches.slice(offset, offset + limit)
        });
        return;
      }

      const webhookBatchResendMatch = url.pathname.match(
        /^\/tx\/v1\/webhook-batch\/(\d+)\/resend$/
      );
      if (webhookBatchResendMatch && method === "POST") {
        const batchId = Number(webhookBatchResendMatch[1]);
        const batch = account.webhookBatches.find(batch => batch.batch_id === batchId);
        if (!batch) {
          sendJson(response, 404, { error: "webhook not found." });
          return;
        }

        recordWebhookBatch(account, batch.webhook, batch.event_count);
        sendJson(response, 200, {
          batch_id: batch.batch_id,
          customer_handle: account.customerHandle,
          webhook: batch.webhook,
          created_at: currentTimestamp(),
          status_code: 200,
          duration_in_ms: 25,
          event_count: batch.event_count
        });
        return;
      }

      if (url.pathname === "/tx/v1/sub-account" && method === "POST") {
        const subAccount = createSubAccount(
          account,
          body?.company_name || "Simulator Company",
          body?.handle
        );
        account.subAccounts.set(subAccount.handle, subAccount);
        sendJson(response, 201, clone(subAccount));
        return;
      }

      if (url.pathname === "/tx/v1/sub-account" && method === "GET") {
        sendJson(response, 200, Array.from(account.subAccounts.values()).map(subAccount => ({
          company_name: subAccount.company_name,
          enabled: subAccount.enabled,
          handle: subAccount.handle
        })));
        return;
      }

      const subAccountMatch = url.pathname.match(/^\/tx\/v1\/sub-account\/([^/]+)(?:\/(.+))?$/);
      if (subAccountMatch) {
        const [, handle, suffix = ""] = subAccountMatch;
        const subAccount = account.subAccounts.get(handle);
        if (!subAccount) {
          sendJson(response, 404, { error: `Sub-account '${handle}' not found.` });
          return;
        }

        if (!suffix && method === "DELETE") {
          account.subAccounts.delete(handle);
          sendNoContent(response);
          return;
        }

        if (suffix === "suspend" && method === "POST") {
          subAccount.enabled = false;
          sendNoContent(response);
          return;
        }

        if (suffix === "activate" && method === "POST") {
          subAccount.enabled = true;
          sendNoContent(response);
          return;
        }

        if (suffix === "api-key" && method === "POST") {
          const apiKeyId = subAccount.apiKeys.length
            ? Math.max(...subAccount.apiKeys.map(key => key.id)) + 1
            : account.nextIds.apiKey++;

          const credential = {
            id: apiKeyId,
            key: createId(`subkey_${handle}`),
            enabled: true
          };

          subAccount.apiKeys.push(credential);

          const scope = {
            account,
            credential,
            handle,
            type: "sub-account"
          };

          apiKeyScopes.set(credential.key, scope);

          sendJson(response, 201, credential);
          return;
        }

        if (suffix === "api-key" && method === "GET") {
          sendJson(response, 200, clone(subAccount.apiKeys));
          return;
        }

        const apiKeyItemMatch = suffix.match(/^api-key\/(\d+)$/);
        if (apiKeyItemMatch && method === "PATCH") {
          if (typeof body?.enabled !== "boolean") {
            sendJson(response, 400, { error: "'enabled' must be a boolean." });
            return;
          }

          const apiKeyId = Number(apiKeyItemMatch[1]);
          const key = subAccount.apiKeys.find(key => key.id === apiKeyId);
          if (!key) {
            sendJson(response, 404, { error: `API key '${apiKeyId}' not found.` });
            return;
          }

          key.enabled = body.enabled;
          sendNoContent(response);
          return;
        }

        if (apiKeyItemMatch && method === "DELETE") {
          const apiKeyId = Number(apiKeyItemMatch[1]);
          const deletedKey = subAccount.apiKeys.find(key => key.id === apiKeyId);
          subAccount.apiKeys = subAccount.apiKeys.filter(key => key.id !== apiKeyId);
          if (deletedKey) {
            apiKeyScopes.delete(deletedKey.key);
          }
          sendNoContent(response);
          return;
        }

        if (suffix === "smtp-password" && method === "POST") {
          const smtpPassword = {
            enabled: true,
            id: account.nextIds.smtpPassword++,
            smtp_password: createId(`smtp_${handle}`)
          };
          subAccount.smtpPasswords.push(smtpPassword);
          sendJson(response, 201, clone(smtpPassword));
          return;
        }

        if (suffix === "smtp-password" && method === "GET") {
          sendJson(response, 200, clone(subAccount.smtpPasswords));
          return;
        }

        const smtpPasswordItemMatch = suffix.match(/^smtp-password\/(\d+)$/);
        if (smtpPasswordItemMatch && method === "DELETE") {
          const smtpPasswordId = Number(smtpPasswordItemMatch[1]);
          subAccount.smtpPasswords = subAccount.smtpPasswords.filter(
            password => password.id !== smtpPasswordId
          );
          sendNoContent(response);
          return;
        }

        if (suffix === "limit" && method === "GET") {
          sendJson(response, 200, subAccount.limit || { sends: -1 });
          return;
        }

        if (suffix === "limit" && method === "PUT") {
          subAccount.limit = body || { sends: -1 };
          sendNoContent(response);
          return;
        }

        if (suffix === "limit" && method === "DELETE") {
          subAccount.limit = null;
          sendNoContent(response);
          return;
        }

        if (suffix === "usage" && method === "GET") {
          const subLimitSends = subAccount.limit?.sends ?? -1;
          const monthlyLimit = subLimitSends === -1 ? account.limit.sends : subLimitSends;

          sendJson(response, 200, {
            period_end_date: currentTimestamp(),
            period_start_date: new Date(new Date().setDate(1)).toISOString(),
            total_usage: subAccount.usage,
            monthly_limit: monthlyLimit
          });
          return;
        }
      }

      if (url.pathname === "/tx/v1/metrics/engagement" && method === "GET") {
        const messages = collectMessages(account, {
          campaignId: url.searchParams.get("campaign_id") || undefined
        });
        const summary = summarizeMessages(messages);
        sendJson(response, 200, {
          buckets: {
            click: createMetricsBuckets(summary.click),
            click_tracking_delivered: createMetricsBuckets(summary.clickTrackingDelivered),
            open: createMetricsBuckets(summary.open),
            open_tracking_delivered: createMetricsBuckets(summary.openTrackingDelivered)
          },
          click: summary.click,
          click_tracking_delivered: summary.clickTrackingDelivered,
          end_time: url.searchParams.get("end_time") || currentTimestamp(),
          open: summary.open,
          open_tracking_delivered: summary.openTrackingDelivered,
          start_time: url.searchParams.get("start_time")
            || new Date(
              Date.now() - 30 * 24 * 60 * 60 * 1000
            ).toISOString()
        });
        return;
      }

      if (url.pathname === "/tx/v1/metrics/performance" && method === "GET") {
        const messages = collectMessages(account, {
          campaignId: url.searchParams.get("campaign_id") || undefined
        });
        const summary = summarizeMessages(messages);
        sendJson(response, 200, {
          bounced: summary.bounced,
          complained: summary.complained,
          buckets: {
            bounced: createMetricsBuckets(summary.bounced),
            complained: createMetricsBuckets(summary.complained),
            delivered: createMetricsBuckets(summary.delivered),
            processed: createMetricsBuckets(summary.processed)
          },
          delivered: summary.delivered,
          end_time: url.searchParams.get("end_time") || currentTimestamp(),
          processed: summary.processed,
          start_time: url.searchParams.get("start_time")
            || new Date(
              Date.now() - 30 * 24 * 60 * 60 * 1000
            ).toISOString()
        });
        return;
      }

      if (url.pathname === "/tx/v1/metrics/recipient-behaviour" && method === "GET") {
        const messages = collectMessages(account, {
          campaignId: url.searchParams.get("campaign_id") || undefined
        });
        const summary = summarizeMessages(messages);
        sendJson(response, 200, {
          buckets: {
            unsubscribe_delivered: createMetricsBuckets(summary.unsubscribeDelivered),
            unsubscribed: createMetricsBuckets(summary.unsubscribed)
          },
          end_time: url.searchParams.get("end_time") || currentTimestamp(),
          start_time: url.searchParams.get("start_time")
            || new Date(
              Date.now() - 30 * 24 * 60 * 60 * 1000
            ).toISOString(),
          unsubscribe_delivered: summary.unsubscribeDelivered,
          unsubscribed: summary.unsubscribed
        });
        return;
      }

      if (url.pathname === "/tx/v1/metrics/volume" && method === "GET") {
        const messages = collectMessages(account, {
          campaignId: url.searchParams.get("campaign_id") || undefined
        });
        const summary = summarizeMessages(messages);
        sendJson(response, 200, {
          buckets: {
            delivered: createMetricsBuckets(summary.delivered),
            dropped: createMetricsBuckets(summary.dropped),
            processed: createMetricsBuckets(summary.processed)
          },
          delivered: summary.delivered,
          dropped: summary.dropped,
          end_time: url.searchParams.get("end_time") || currentTimestamp(),
          processed: summary.processed,
          start_time: url.searchParams.get("start_time")
            || new Date(
              Date.now() - 30 * 24 * 60 * 60 * 1000
            ).toISOString()
        });
        return;
      }

      const senderMetricsMatch = url.pathname.match(/^\/tx\/v1\/metrics\/senders\/([^/]+)$/);
      if (senderMetricsMatch && method === "GET") {
        const [, senderType] = senderMetricsMatch;
        const limit = Number(url.searchParams.get("limit") || "10");
        const offset = Number(url.searchParams.get("offset") || "0");
        const sortOrder = url.searchParams.get("sort_order") || "desc";

        const senders = senderType === "campaigns"
          ? Array.from(collectMessages(account).reduce((map, message) => {
            const name = message.campaignId || "uncategorized";
            const current = map.get(name) || {
              bounced: 0,
              delivered: 0,
              dropped: 0,
              name,
              processed: 0
            };
            current.bounced += message.bounced;
            current.delivered += message.delivered;
            current.dropped += message.dropped;
            current.processed += message.processed;
            map.set(name, current);
            return map;
          }, new Map()).values())
          : Array.from(account.subAccounts.values()).map(subAccount => ({
            bounced: 0,
            delivered: subAccount.usage,
            dropped: 0,
            name: subAccount.handle,
            processed: subAccount.usage
          }));

        senders.sort((left, right) => {
          const direction = sortOrder === "asc" ? 1 : -1;
          return direction * (left.processed - right.processed);
        });

        sendJson(response, 200, {
          end_time: currentTimestamp(),
          limit,
          offset,
          senders: senders.slice(offset, offset + limit),
          start_time: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString(),
          total: senders.length
        });
        return;
      }

      if (url.pathname === "/tx/v1/usage" && method === "GET") {
        let totalUsage = collectMessages(account).length;
        let monthlyLimit = account.limit.sends;

        if (scopeHandle) {
          const subAccount = account.subAccounts.get(scopeHandle);
          if (subAccount) {
            totalUsage = subAccount.usage;
            const subLimitSends = subAccount.limit?.sends ?? -1;
            monthlyLimit = subLimitSends === -1 ? account.limit.sends : subLimitSends;
          }
        }

        sendJson(response, 200, {
          period_end_date: currentTimestamp(),
          period_start_date: new Date(new Date().setDate(1)).toISOString(),
          total_usage: totalUsage,
          monthly_limit: monthlyLimit
        });
        return;
      }

      if (url.pathname === "/tx/v1/suppression-list" && method === "POST") {
        const entries = body?.suppression_entries || [];
        for (const entry of entries) {
          account.suppressionEntries.push({
            created_at: currentTimestamp(),
            notes: entry.notes,
            recipient: entry.recipient,
            sender: undefined,
            source: "api",
            suppression_types: entry.suppression_types || ["non-transactional"]
          });
        }
        sendNoContent(response);
        return;
      }

      if (url.pathname === "/tx/v1/suppression-list" && method === "GET") {
        const recipient = url.searchParams.get("recipient");
        const source = url.searchParams.get("source");
        const limit = Number(url.searchParams.get("limit") || "1000");
        const offset = Number(url.searchParams.get("offset") || "0");

        let suppressionList = account.suppressionEntries;
        if (recipient) {
          suppressionList = suppressionList.filter(entry => entry.recipient === recipient);
        }
        if (source) {
          suppressionList = suppressionList.filter(entry => entry.source === source);
        }

        sendJson(response, 200, {
          suppression_list: suppressionList.slice(offset, offset + limit)
        });
        return;
      }

      const suppressionDeleteMatch = url.pathname.match(
        /^\/tx\/v1\/suppression-list\/recipients\/([^/]+)$/
      );
      if (suppressionDeleteMatch && method === "DELETE") {
        const [, recipient] = suppressionDeleteMatch;
        const source = url.searchParams.get("source");
        account.suppressionEntries = account.suppressionEntries.filter((entry) => {
          if (entry.recipient !== decodeURIComponent(recipient)) return true;
          if (!source || source === "all") return false;
          return entry.source !== source;
        });
        sendNoContent(response);
        return;
      }

      notFound(response);
    }
    catch (error) {
      const message = error instanceof Error ? error.message : "Simulator error";
      sendText(response, 500, message);
    }
  };

  return {
    handler,
    state: {
      accounts,
      apiKeyScopes
    }
  };
};
