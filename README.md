# test

## Development

This repository contains a minimal Express service exposing a `GET /version` endpoint.

### Setup

```bash
npm install
```

### Running the service

```bash
npm start
```

The service listens on port `3000` by default.

### GET /version

Returns non-sensitive build metadata as JSON:

```json
{
  "version": "1.0.0",
  "commit": "abc1234",
  "buildTime": "2024-01-01T00:00:00.000Z"
}
```

Values are sourced from environment variables:

- `APP_VERSION` (required)
- `APP_COMMIT` (optional, short commit id recommended)
- `APP_BUILD_TIME` (optional, ISO-8601 timestamp recommended)

If `APP_VERSION` is missing, the endpoint responds with HTTP 500 and a generic error message without leaking configuration details.

### Testing

```bash
npm test
```

This runs the Jest test suite, including tests for `GET /version`.