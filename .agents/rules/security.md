# Security Rules

- Never commit `.env` files, credentials, API keys, tokens, or payment secrets.
- Never print secrets in logs, test output, or CI artifacts.
- Keep production secrets exclusively in hosting environments and deployment secrets in GitHub Actions Secrets.
- Use minimal `permissions` in GitHub Actions workflows.
- Never use `pull_request_target` to execute untrusted contributor code.
- Validate all external inputs on the backend before processing.
- Do not integrate Razorpay; Cashfree is the approved payment gateway.
