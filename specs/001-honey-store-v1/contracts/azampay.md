# Contract: AzamPay

## Outbound
1. `POST {AZAMPAY_AUTH_URL}/AppRegistration/GenerateToken`
   body `{ "appName", "clientId", "clientSecret" }` → `{ data: { accessToken, expire } }`
2. `POST {AZAMPAY_API_URL}/azampay/mno/checkout`
   headers `Authorization: Bearer <token>`, `X-API-Key: <AZAMPAY_API_KEY>`
   body `{ "accountNumber": "2557XXXXXXXX", "amount": "15000", "currency": "TZS", "externalId": "<payment.externalId>", "provider": "Mpesa|Tigo|Airtel|Halopesa|Azampesa" }`
   → `{ transactionId, message, success }`

## Inbound callback
`POST /api/payments/azampay/callback?token=<secret>`
```json
{ "msisdn": "2557...", "amount": "15000", "message": "...", "utilityref": "<externalId>",
  "operator": "Mpesa", "reference": "<provider ref>", "transactionstatus": "success|failure",
  "submerchantAcc": null, "externalreference": "<externalId>" }
```
Responses: `200 {ok:true}` processed or already final; `401` bad token; `404` unknown reference; `400` amount mismatch/invalid body.
