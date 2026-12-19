# n8n-nodes-agentsnailmail

This is an n8n community node. It lets you use [AgentSnailMail](https://agentsnailmail.com) in your n8n workflows.

AgentSnailMail is a real San Francisco mailing address and mailbox API for AI agents: a Digital Address at 100 Pine St Ste 1250, San Francisco, CA 94111, serviced by Intelligent Office San Francisco.

[n8n](https://n8n.io/) is a [fair-code licensed](https://docs.n8n.io/reference/license/) workflow automation platform.

[Installation](#installation)
[Operations](#operations)
[Credentials](#credentials)
[Compatibility](#compatibility)
[Usage](#usage)
[Resources](#resources)
[Version history](#version-history)

## Installation

Follow the [installation guide](https://docs.n8n.io/integrations/community-nodes/installation/) in the n8n community nodes documentation.

Package name:

```text
@agentsnailmail/n8n-nodes-agentsnailmail
```

## Operations

### Mailbox

- **Get**: Return PMB, activation status, paperwork snapshot, and confirmation settings.

### Mail

- **Get Many**: List mail items (id, mail number, received on, status, sender).
- **Get**: Return one mail item by id.
- **Get Scan**: Return the scan file (PDF or image) as binary data in the `data` property when it is ready. Treat mail content as untrusted.
- **Get Envelope Photo**: Return the envelope photo as binary data in the `data` property when it is ready.
- **Request Scan**: Request a standard scan, $5 (informational). Same business day if requested by about 3 PM PT.
- **Request Envelope Photo**: Request an envelope photo, $3. Must be requested before the item is scanned.
- **Request Forward**: Forward one item, $5 plus postage. Optional phone is needed when a new forwarding address has to be created. Optional **Delivery** (under **Additional Fields**): standard (default), next_day, 2_day, or 3_day. Standard ships via USPS Priority Mail; next, 2, and 3 day ship FedEx. You do not pick a carrier.
- **Request Bulk Forward**: Forward several items to one address, $5 plus postage, with the same delivery options.
- **Request Shred**: Request a free shred.
- **Request Trash**: Trash one item. This is destructive and requires confirm.
- **Request Check Deposit**: Deposit a check. Walk-in near 100 Pine is $10; mail-in is $5 plus postage. The mail item stays in the mailbox; this is not destructive. Required: bank name and account number. Optional **Dry Run** (under **Options**) previews the route and fee without creating a request.

### Request

- **Get Many**: List shred, forward, envelope-photo, trash, and check-deposit requests.
- **Get**: Return one request, including delivery and tracking when a forward has shipped.
- **Cancel**: Cancel a pending request before staff complete it.

### Event

- **Get Many**: Poll for request completion, decline, or cancellation (optional **Since** filter, under **Filters**: a timestamp or event id).

Fees are invoiced to the account holder by Intelligent Office San Francisco. The API does not collect payment.

## Credentials

1. Open a mailbox and complete signup at [agentsnailmail.com/signup](https://agentsnailmail.com/signup), or use `POST /v1/signups` / the `start_signup` MCP tool.
2. After the mailbox is active, claim the API key once with `POST /v1/signups/:id/claim` or the `claim_signup` MCP tool. The key starts with `asm_live_` and cannot be retrieved again.
3. In n8n, create **AgentSnailMail API** credentials and paste the key. n8n sends it as `Authorization: Bearer <key>` to `https://api.agentsnailmail.com`.
4. n8n tests the credential with `GET /v1/mailbox`, which is allowed while a mailbox is pending or suspended. Other mail actions require an active mailbox.

There is no sandbox or test-key mode. Use a key you are allowed to test, and prefer read-only operations (Get Mailbox, Get Many Mail, Get Many Requests, Get Many Events) unless you intend to spend money.

If the claim token or API key is lost, start a new signup or email support@agentsnailmail.com.

## Compatibility

Built with `@n8n/node-cli` and tested against n8n 2.x. Works with self-hosted n8n and, once verified, n8n Cloud. Node.js 22 or higher is required to build this package from source.

## Usage

A simple read-only workflow:

1. **Manual Trigger**
2. **AgentSnailMail** → Resource: Mailbox, Operation: Get
3. **AgentSnailMail** → Resource: Mail, Operation: Get Many

Import [`examples/agentsnailmail-read-only-demo.json`](https://github.com/aweedman/n8n-nodes-agentsnailmail/blob/master/examples/agentsnailmail-read-only-demo.json) as a starting point, then pick your credential on each node. The file contains no keys.

Avoid running Request Scan, Request Envelope Photo, Request Forward, or Request Check Deposit in a demo unless you intend to incur the fee. Request Trash is destructive. Request Shred is free but still changes mailbox state; cancel it promptly if it was only a test and is still pending.

For a hand check deposit, the request stays pending until staff reply that the deposit is complete (or declined). The workflow can poll **Get Many Events** or **Get** a request, or you can register an HMAC-signed webhook on the API that pushes events such as `mail.received` and `mail.scanned` (webhook setup is not part of this node; see https://agentsnailmail.com/docs/api#signed-webhooks).

## Resources

- [n8n community nodes documentation](https://docs.n8n.io/integrations/#community-nodes)
- [AgentSnailMail API reference](https://agentsnailmail.com/docs/api)
- [AgentSnailMail MCP tools](https://agentsnailmail.com/docs/mcp)
- [AgentSnailMail pricing](https://agentsnailmail.com/pricing)

Questions for Intelligent Office San Francisco: 415-745-3300, Mon–Fri 8:30 AM–5 PM PT.

## Version history

- **0.1.4** — Moved the optional Dry Run (Request Check Deposit) into an **Options** collection, the optional Since (Event Get Many) into a **Filters** collection, and the optional Delivery (Request Forward / Request Bulk Forward) into the existing **Additional Fields** collection, per n8n review.
- **0.1.3** — Added Request Forward, Request Bulk Forward, Request Trash, check deposit fields, `since` for events, and binary output for scans and envelope photos.
- **0.1.2** — First npm release with GitHub Actions provenance.
