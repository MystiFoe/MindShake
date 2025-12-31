# MindShake API Documentation 🛠️

Base URL: `https://api.mindshake.ai/api`

## Authentication
MindShake uses JWT tokens for session management. Requests must include the `Authorization: Bearer <token>` header.

### Verify Firebase Token
`POST /auth/verify-firebase-token`
Exchanges a Firebase ID Token for a MindShake session JWT.

**Request:**
```json
{ "id_token": "firebase_token_here" }
```

**Response:**
```json
{ "token": "migsak_jwt_token" }
```

---

## Memories

### Get Memories
`GET /memories?category=Technical`
Retrieves intelligence clusters from the vault.

### Create Memory
`POST /memories`
Ingests new context into the vault.

**Request Body:**
```json
{
  "original_text": "Had coffee with Sarah to discuss AI",
  "image": "base64_string_optional"
}
```

---

## Intelligence & Search

### Semantic Search
`POST /search`
Performs neural expansion and synthesis on the vault data.

**Request:**
```json
{ "query": "What did we discuss about AI strategy?" }
```

**Response:**
```json
{
  "answer": "Synthesis of your discussion...",
  "sources": [...],
  "confidence": 0.95,
  "thoughts": ["Expanding query...", "Ranking nodes..."]
}
```

---

## Billing

- `GET /billing/subscription`: Returns current tier, usage, and streak status.
- `POST /billing/create-checkout`: Generates a Stripe checkout URL.
- `POST /billing/create-portal`: Generates a Stripe customer portal session.

---

## Error Codes
| Code | Meaning |
|------|---------|
| 401  | Session Expired / Invalid Token |
| 403  | Tier Limit Reached (Upgrade Required) |
| 429  | Neural Rate Limit Exceeded |
| 500  | Processing Logic Fault |
