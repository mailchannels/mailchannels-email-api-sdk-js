import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { MailChannels } from "~/mailchannels";
import { createSimulator } from "~/simulator";

describe("Email API simulator", () => {
  const parentApiKey = "local-parent-key";
  const webhookEndpoint = "http://127.0.0.1:9999/webhooks/mailchannels";

  let baseUrl = "";
  let simulator: ReturnType<typeof createSimulator>;

  beforeAll(async () => {
    simulator = createSimulator({ port: 0, silent: true });
    const simulatorUrl = await simulator.listen();
    if (!simulatorUrl)
      throw new Error("Expected the email API simulator to return a listening URL.");
    baseUrl = simulatorUrl;
  });

  afterAll(async () => {
    vi.spyOn(console, "info").mockImplementationOnce(() => {});
    await simulator.close();
  });

  it("should exit with error for invalid port", async () => {
    const errorSpy = vi.spyOn(console, "error").mockImplementation(() => undefined);
    const createInvalidSimulator = () => createSimulator({ port: -1 });
    expect(createInvalidSimulator).toThrow();
    expect(errorSpy).toHaveBeenCalledWith(
      "[Simulator] Invalid port '-1': must be an integer between 0 and 65535."
    );
    errorSpy.mockRestore();
  });

  it.each([
    { path: "/tx/v1/send", status: 202, field: "results" },
    { path: "/tx/v1/send?dry-run=true", status: 200, field: "data" },
    { path: "/tx/v1/send-async", status: 202, field: "queued_at" }
  ])("should return HTTP $status and $field for $path", async ({ path, status, field }) => {
    const fake = {
      content: [{ type: "text/plain", value: "Hello" }],
      from: { email: "sender@example.com" },
      personalizations: [{ to: [{ email: "recipient@example.com" }] }],
      subject: "Hello"
    };
    const response = await fetch(`${baseUrl}${path}`, {
      body: JSON.stringify(fake),
      headers: { "Content-Type": "application/json", "X-Api-Key": "send-contract-key" },
      method: "POST"
    });

    expect(response.status).toBe(status);
    expect(await response.json()).toHaveProperty(field);
  });

  it.each(["send", "queue"] as const)("should capture email details from %s", async (method) => {
    const apiKey = `capture-${method}-key`;
    const mailchannels = new MailChannels(apiKey, { baseUrl });
    const fake = {
      from: "sender@example.com",
      html: "<p>Hello {{name}}</p>",
      personalizations: [
        {
          bcc: "archive@example.com",
          cc: "copy@example.com",
          subject: "Welcome Alice",
          to: [{ email: "alice@example.com", name: "Alice" }, "team@example.com"]
        },
        {
          to: "bob@example.com"
        }
      ],
      subject: "Welcome",
      template: { type: "mustache" as const, data: { name: "Reader" } },
      text: "Hello {{name}}"
    };

    const { data, error } = await mailchannels.emails[method](fake);

    expect(error).toBeNull();
    expect(data?.requestId).toBeTruthy();

    const scope = simulator.state.emailApi.apiKeyScopes.get(apiKey);
    const content = [
      { type: "text/plain", value: fake.text },
      { type: "text/html", value: fake.html }
    ];
    const status = method === "send" ? "sent" : "queued";
    expect(scope?.account.messages).toMatchObject([
      {
        bcc: ["archive@example.com"],
        cc: ["copy@example.com"],
        content,
        requestId: data?.requestId,
        status,
        subject: "Welcome Alice",
        timestamp: expect.any(String),
        to: ["alice@example.com", "team@example.com"]
      },
      {
        bcc: [],
        cc: [],
        content,
        requestId: data?.requestId,
        status,
        subject: fake.subject,
        timestamp: expect.any(String),
        to: ["bob@example.com"]
      }
    ]);
    const sentCount = method === "send" ? 2 : 0;
    expect((await mailchannels.metrics.usage()).data?.total).toBe(sentCount);
    expect((await mailchannels.metrics.volume()).data?.delivered).toBe(sentCount);
  });

  it("should support the primary email and webhook flows against a local server", async () => {
    const mailchannels = new MailChannels(parentApiKey, { baseUrl });

    const dkimKey = await mailchannels.domains.dkim.create("example.com", {
      selector: "mailchannels"
    });
    expect(dkimKey.error).toBeNull();
    expect(dkimKey.data?.selector).toBe("mailchannels");

    const sendResult = await mailchannels.emails.send({
      campaignId: "welcome-campaign",
      dkim: {
        domain: "example.com",
        selector: "mailchannels"
      },
      from: "sender@example.com",
      html: "<p>Hello {{name}}</p>",
      personalizations: [{
        headers: {
          "X-Customer": "simulator"
        },
        template: {
          data: {
            name: "Alice"
          }
        },
        subject: "Welcome Alice",
        to: "alice@example.com"
      }],
      subject: "Welcome",
      template: { type: "mustache" }
    });

    expect(sendResult.data?.requestId).toBeTruthy();
    expect(sendResult.data?.results?.[0]?.status).toBe("sent");

    const dryRunResult = await mailchannels.emails.send({
      from: "sender@example.com",
      html: "<p>Hello {{name}}</p>",
      personalizations: [{
        template: {
          data: {
            name: "Bob"
          }
        },
        to: "bob@example.com"
      }],
      subject: "Dry Run",
      template: { type: "mustache" }
    }, true);

    expect(dryRunResult.data?.rendered?.[0]).toContain("Hello Bob");
    const parentScope = simulator.state.emailApi.apiKeyScopes.get(parentApiKey);
    expect(parentScope?.account.messages).toHaveLength(1);

    const queueResult = await mailchannels.emails.queue({
      from: "sender@example.com",
      html: "<p>Queued</p>",
      to: "queued@example.com",
      subject: "Queued"
    });
    expect(queueResult.error).toBeNull();
    expect(queueResult.data?.queuedAt).toBeTruthy();

    const checkDomainResult = await mailchannels.domains.check("example.com");
    expect(checkDomainResult.error).toBeNull();
    expect(checkDomainResult.data?.spf.verdict).toBe("passed");
    expect(checkDomainResult.data?.spf.spfRecord).toBe(
      "v=spf1 a mx include:relay.mailchannels.local ~all"
    );

    const getDkimKeysResult = await mailchannels.domains.dkim.list("example.com", {
      includeDnsRecord: true
    });
    expect(getDkimKeysResult.error).toBeNull();
    expect(getDkimKeysResult.data?.length || 0).toBeGreaterThan(0);

    const rotateDkimKeyResult = await mailchannels.domains.dkim.rotate(
      "example.com",
      "mailchannels",
      {
        newKey: {
          selector: "mailchannels-next"
        }
      }
    );
    expect(rotateDkimKeyResult.error).toBeNull();
    expect(rotateDkimKeyResult.data?.new.selector).toBe("mailchannels-next");
    expect(rotateDkimKeyResult.data?.rotated.status).toBe("rotated");

    const updateDkimKeyResult = await mailchannels.domains.dkim.updateStatus("example.com", {
      selector: "mailchannels-next",
      status: "revoked"
    });
    expect(updateDkimKeyResult).toEqual({
      success: true,
      error: null
    });

    const createCustomTrackingResult = await mailchannels.domains.customTracking.create(
      "clickdemo",
      "click.example.com",
      "click"
    );
    expect(createCustomTrackingResult.error).toBeNull();
    expect(createCustomTrackingResult.data).toMatchObject({
      dnsSetupRequired: false,
      name: "clickdemo",
      hostname: "click.example.com",
      scope: "click",
      status: "active"
    });

    const listCustomTrackingResult = await mailchannels.domains.customTracking.list({
      scope: "click",
      status: "active"
    });
    expect(listCustomTrackingResult.error).toBeNull();
    expect(listCustomTrackingResult.data?.total).toBe(1);
    expect(listCustomTrackingResult.data?.customTrackingDomains[0]).toMatchObject({
      name: "clickdemo",
      hostname: "click.example.com"
    });

    const updateCustomTrackingResult = await mailchannels.domains.customTracking.update(
      "click.example.com",
      "click",
      {
        name: "clickdemo-renamed",
        status: "disabled"
      }
    );
    expect(updateCustomTrackingResult.error).toBeNull();
    expect(updateCustomTrackingResult.data).toMatchObject({
      dnsSetupRequired: false,
      name: "clickdemo-renamed",
      hostname: "click.example.com",
      scope: "click",
      status: "disabled"
    });

    const deleteCustomTrackingResult = await mailchannels.domains.customTracking.delete(
      "click.example.com",
      "click"
    );
    expect(deleteCustomTrackingResult).toEqual({
      success: true,
      error: null
    });

    const emptyCustomTrackingResult = await mailchannels.domains.customTracking.list({
      name: "clickdemo-renamed"
    });
    expect(emptyCustomTrackingResult.data?.total).toBe(0);

    const createWebhookResult = await mailchannels.webhooks.create(webhookEndpoint);
    expect(createWebhookResult).toEqual({
      success: true,
      error: null
    });

    const listWebhooksResult = await mailchannels.webhooks.list();
    expect(listWebhooksResult.data).toContainEqual({ webhook: webhookEndpoint });

    const signingKeyResult = await mailchannels.webhooks.getSigningKey("simulator-default");
    expect(signingKeyResult.data?.key).toBe("SIMULATOR_PUBLIC_SIGNING_KEY");

    const validateWebhooksResult = await mailchannels.webhooks.validate("sim-test-request");
    expect(validateWebhooksResult.data?.allPassed).toBe(true);
    expect(validateWebhooksResult.data?.results[0]?.response?.status).toBe(200);

    const batchesResult = await mailchannels.webhooks.batches({
      limit: 10,
      statuses: ["2xx"]
    });
    expect(batchesResult.error).toBeNull();
    expect(batchesResult.data?.length || 0).toBeGreaterThan(0);
    expect(batchesResult.data?.[0]?.status).toBe("2xx_response");

    const firstBatchId = batchesResult.data?.[0]?.batchId;
    if (!firstBatchId) throw new Error("Expected at least one webhook batch to resend.");

    const resendBatchResult = await mailchannels.webhooks.resendBatch(firstBatchId);
    expect(resendBatchResult.error).toBeNull();
    expect(resendBatchResult.data?.batchId).toBe(firstBatchId);
    expect(resendBatchResult.data?.statusCode).toBe(200);
    expect(resendBatchResult.data?.eventCount).toBeGreaterThan(0);

    const deleteWebhooksResult = await mailchannels.webhooks.deleteAll();
    expect(deleteWebhooksResult.success).toBe(true);
  });

  it("should create, update, and remove a webhook failure threshold", async () => {
    const { webhooks } = new MailChannels(parentApiKey, { baseUrl });

    const createWebhookResult = await webhooks.create(webhookEndpoint, { failureThreshold: 1 });
    expect(createWebhookResult.success).toBe(true);

    const createdWebhooks = await webhooks.list();
    expect(createdWebhooks.data).toEqual([{ webhook: webhookEndpoint, failureThreshold: 1 }]);

    const updateWebhookResult = await webhooks.update(webhookEndpoint, 2);
    expect(updateWebhookResult.success).toBe(true);

    const updatedWebhooks = await webhooks.list();
    expect(updatedWebhooks.data).toEqual([{ webhook: webhookEndpoint, failureThreshold: 2 }]);

    const deleteThresholdResult = await webhooks.deleteFailureThreshold(webhookEndpoint);
    expect(deleteThresholdResult.success).toBe(true);

    const webhooksWithoutThreshold = await webhooks.list();
    expect(webhooksWithoutThreshold.data).toEqual([{ webhook: webhookEndpoint }]);

    const restoreThresholdResult = await webhooks.update(webhookEndpoint, 3);
    expect(restoreThresholdResult.success).toBe(true);

    const deleteWebhooksResult = await webhooks.deleteAll();
    expect(deleteWebhooksResult.success).toBe(true);

    const recreateWebhookResult = await webhooks.create(webhookEndpoint);
    expect(recreateWebhookResult.success).toBe(true);

    const recreatedWebhooks = await webhooks.list();
    expect(recreatedWebhooks.data).toEqual([{ webhook: webhookEndpoint }]);
  });

  it("should disable and re-enable authentication for an individual sub-account API key", async () => {
    const { subAccounts } = new MailChannels(parentApiKey, { baseUrl });
    const handle = "keytoggle";
    expect((await subAccounts.create("Simulator Company", handle)).data?.handle).toBe(handle);

    const first = await subAccounts.apiKeys.create(handle);
    const second = await subAccounts.apiKeys.create(handle);
    if (!first.data || !second.data) throw new Error("Expected two sub-account API keys.");
    expect(first.data.enabled).toBe(true);
    expect(second.data.enabled).toBe(true);

    const firstClient = new MailChannels(first.data.key, { baseUrl });
    const secondClient = new MailChannels(second.data.key, { baseUrl });
    expect((await firstClient.metrics.usage()).error).toBeNull();

    const disableResult = await subAccounts.apiKeys.update(handle, first.data.id, false);
    expect(disableResult).toEqual({
      success: true,
      error: null
    });
    expect((await subAccounts.apiKeys.list(handle)).data).toEqual([
      expect.objectContaining({ id: first.data.id, enabled: false }),
      expect.objectContaining({ id: second.data.id, enabled: true })
    ]);
    expect((await firstClient.metrics.usage()).error).toMatchObject({
      statusCode: 403,
      type: "permission_error"
    });
    expect((await secondClient.metrics.usage()).error).toBeNull();

    expect((await subAccounts.apiKeys.update(handle, first.data.id, true)).success).toBe(true);
    expect((await subAccounts.apiKeys.list(handle)).data).toEqual([
      expect.objectContaining({ id: first.data.id, enabled: true }),
      expect.objectContaining({ id: second.data.id, enabled: true })
    ]);
    expect((await firstClient.metrics.usage()).error).toBeNull();
  });

  it("should support sub-account, metrics, and suppression workflows against a local server", async () => {
    const mailchannels = new MailChannels(parentApiKey, { baseUrl });
    const parentSendResult = await mailchannels.emails.send({
      campaignId: "welcome-campaign",
      from: "sender@example.com",
      html: "<p>Parent campaign</p>",
      to: "parent@example.com",
      subject: "Parent campaign"
    });
    expect(parentSendResult.data?.requestId).toBeTruthy();

    const createSubAccountResult = await mailchannels.subAccounts.create(
      "Simulator Company",
      "simacct"
    );
    expect(createSubAccountResult.data?.handle).toBe("simacct");

    const listSubAccountsResult = await mailchannels.subAccounts.list();
    expect(listSubAccountsResult.data?.some(account => account.handle === "simacct")).toBe(true);

    const createApiKeyResult = await mailchannels.subAccounts.apiKeys.create("simacct");
    expect(createApiKeyResult.data?.key).toBeTruthy();
    const createdApiKey = createApiKeyResult.data;
    if (!createdApiKey) throw new Error("Expected the simulator to create a sub-account API key.");

    const listApiKeysResult = await mailchannels.subAccounts.apiKeys.list("simacct");
    expect(listApiKeysResult.data?.length).toBe(1);
    const apiKey = listApiKeysResult.data?.at(0);
    expect(apiKey).toBeDefined();
    if (!apiKey) throw new Error("Expected an API key for the simulator sub-account.");

    const createSmtpPasswordResult = await mailchannels.subAccounts.smtpPasswords.create(
      "simacct"
    );
    expect(createSmtpPasswordResult.data?.smtpPassword).toBeTruthy();

    const listSmtpPasswordsResult = await mailchannels.subAccounts.smtpPasswords.list("simacct");
    expect(listSmtpPasswordsResult.data?.length).toBe(1);
    const smtpPassword = listSmtpPasswordsResult.data?.at(0);
    expect(smtpPassword).toBeDefined();
    if (!smtpPassword) throw new Error("Expected an SMTP password for the simulator sub-account.");

    const getLimitBeforeResult = await mailchannels.subAccounts.limits.get("simacct");
    expect(getLimitBeforeResult.data?.sends).toBe(-1);

    const setLimitResult = await mailchannels.subAccounts.limits.set("simacct", { sends: 42 });
    expect(setLimitResult.success).toBe(true);

    const getLimitAfterResult = await mailchannels.subAccounts.limits.get("simacct");
    expect(getLimitAfterResult.data?.sends).toBe(42);

    const subAccountClient = new MailChannels(createdApiKey.key, { baseUrl });
    const subAccountSendResult = await subAccountClient.emails.send({
      campaignId: "sub-account-campaign",
      from: "sender@example.com",
      html: "<p>Sub-account mail</p>",
      to: "child@example.com",
      subject: "Sub-account"
    });
    expect(subAccountSendResult.data?.requestId).toBeTruthy();
    const subAccountScope = simulator.state.emailApi.apiKeyScopes.get(createdApiKey.key);
    expect(subAccountScope?.account.messages).toContainEqual(expect.objectContaining({
      requestId: subAccountSendResult.data?.requestId,
      scopeHandle: "simacct",
      subject: "Sub-account"
    }));

    const usageResult = await mailchannels.metrics.usage();
    expect((usageResult.data?.total || 0) >= 1).toBe(true);

    const engagementResult = await mailchannels.metrics.engagement({
      campaignId: "welcome-campaign"
    });
    expect(engagementResult.data?.openTrackingDelivered).toBeDefined();

    const performanceResult = await mailchannels.metrics.performance();
    expect(performanceResult.data?.processed).toBeDefined();

    const recipientBehaviourResult = await mailchannels.metrics.recipientBehaviour();
    expect(recipientBehaviourResult.data?.unsubscribeDelivered).toBeDefined();

    const volumeResult = await mailchannels.metrics.volume();
    expect(volumeResult.data?.delivered).toBeDefined();

    const senderCampaignsResult = await mailchannels.metrics.senders("campaigns");
    expect(
      senderCampaignsResult.data?.senders.some(sender => sender.name === "welcome-campaign")
    ).toBe(true);

    const senderSubAccountsResult = await mailchannels.metrics.senders("sub-accounts");
    expect(
      senderSubAccountsResult.data?.senders.some(sender => sender.name === "simacct")
    ).toBe(true);

    const createSuppressionResult = await mailchannels.suppressions.create([{
      notes: "local simulator",
      recipient: "suppressed@example.com"
    }]);
    expect(createSuppressionResult.success).toBe(true);

    const listSuppressionsResult = await mailchannels.suppressions.list({
      recipient: "suppressed@example.com"
    });
    expect(listSuppressionsResult.data).toHaveLength(1);

    const deleteSuppressionResult = await mailchannels.suppressions.delete(
      "suppressed@example.com",
      "all"
    );
    expect(deleteSuppressionResult.success).toBe(true);

    const subAccountUsageResult = await mailchannels.subAccounts.getUsage("simacct");
    expect((subAccountUsageResult.data?.total || 0) >= 1).toBe(true);

    expect((await mailchannels.subAccounts.suspend("simacct")).success).toBe(true);
    expect((await mailchannels.subAccounts.activate("simacct")).success).toBe(true);
    expect((await mailchannels.subAccounts.limits.delete("simacct")).success).toBe(true);
    expect(
      (await mailchannels.subAccounts.apiKeys.delete("simacct", apiKey.id)).success
    ).toBe(true);
    expect(
      (await mailchannels.subAccounts.smtpPasswords.delete("simacct", smtpPassword.id)).success
    ).toBe(true);
    expect((await mailchannels.subAccounts.delete("simacct")).success).toBe(true);
  }
  );
});
