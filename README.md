# n8n-nodes-eusend

An n8n community node for [eusend](https://eusend.dev), the EU-native email API. Send transactional email and manage your contacts from a workflow.

[Installation](#installation) · [Credentials](#credentials) · [Operations](#operations) · [Example workflows](#example-workflows) · [Resources](#resources)

## Installation

In n8n, go to **Settings > Community nodes > Install** and enter `@eusend_dev/n8n-nodes-eusend`. See n8n's [installation guide](https://docs.n8n.io/integrations/community-nodes/installation/) for other ways to install.

The node needs n8n 2.46.1 or later.

On n8n 3.0 or later, set `N8N_UNVERIFIED_PACKAGES_ENABLED=true` on your instance and restart it first. n8n blocks community nodes it has not verified by default, and this one is waiting for review. For the same reason it is not available on n8n Cloud yet.

## Credentials

1. Create a free account at [eusend.dev](https://eusend.dev) and [verify your sending domain](https://eusend.dev/docs/domains).
2. Create a key under [API keys](https://eusend.dev/api-keys).
3. In n8n, add an **Eusend API** credential and paste the key.

| Key                  | What it can do in n8n                                                                        |
| -------------------- | -------------------------------------------------------------------------------------------- |
| Full access          | Everything                                                                                   |
| Sending access       | Send and cancel emails. n8n's connection test reports the limited access, but sending works. |
| Test (`eu_test_...`) | Sends run through eusend without being delivered. Contacts are not available.                |

## Operations

**Email**

- **Send** an email with HTML, text or a saved template. Supports CC, BCC, reply-to, attachments, tags, tracking, scheduling and idempotency keys.
- **Get** an email and its delivery status.
- **Get Many** emails, filtered by status, sender or recipient.
- **Cancel** a scheduled email.

**Contact**

- **Create or Update** a contact in an audience. Names and properties you leave out are cleared on an existing contact.
- **Update** only the fields you choose, including whether the contact is subscribed.
- **Get**, **Get Many** and **Delete** contacts.

## Example workflows

**Confirm a form submission.** Connect an _n8n Form Trigger_ to _eusend: Send email_. Set **To** to `{{ $json.Email }}` and write the subject and HTML.

**Add new customers to an audience.** Connect your shop or CRM trigger to _eusend: Create or update contact_. Pick the audience, map the email, and add the first name under **Additional Fields**.

**Send a file.** Connect a node that outputs a file to _eusend: Send email_. Under **Options > Attachments**, enter the name of the binary field, usually `data`.

**Send once, even if the workflow is retried.** Under **Options > Idempotency Key**, enter something unique to the email, such as `order-{{ $json.orderId }}`.

**Sync a long list.** eusend accepts 100 requests per 10 seconds per workspace. For more items than that, add **Batching** under **Request Options**, for example 50 items per batch and 6000 ms between batches.

## Resources

- [eusend n8n guide](https://eusend.dev/docs/integrations/n8n)
- [eusend API reference](https://eusend.dev/docs/reference)
- [n8n community nodes documentation](https://docs.n8n.io/integrations/community-nodes/)

## Development

```bash
npm install
npm run build && npm test
npm run lint
npm run dev
```

## License

[MIT](LICENSE)
