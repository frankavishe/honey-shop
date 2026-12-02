/**
 * Local dev helper: simulate an AzamPay callback for a payment created while AZAMPAY_MOCK=true.
 * It goes through the same code path as the real callback route (applyPaymentCallback).
 *
 *   npm run simulate:payment -- <externalId | orderNumber | orderId> [success|fail]
 */
try {
  process.loadEnvFile(".env");
} catch {
  // no .env file: rely on the real environment
}

async function main() {
  const [ref, outcome = "success"] = process.argv.slice(2);
  if (!ref || !["success", "fail"].includes(outcome)) {
    console.error("Usage: npm run simulate:payment -- <externalId | orderNumber | orderId> [success|fail]");
    process.exitCode = 1;
    return;
  }

  // imported after the env is loaded so module-level config sees it
  const { db } = await import("../src/lib/db");
  const { applyPaymentCallback } = await import("../src/lib/orders");

  try {
    const payment =
      (await db.payment.findUnique({ where: { externalId: ref } })) ??
      (await db.payment.findFirst({
        where: { status: "INITIATED", order: { OR: [{ number: ref }, { id: ref }] } },
        orderBy: { createdAt: "desc" },
      }));
    if (!payment) {
      console.error(`No payment found for "${ref}". Place an order first.`);
      process.exitCode = 1;
      return;
    }

    const result = await applyPaymentCallback({
      msisdn: payment.msisdn,
      amount: String(payment.amountTzs),
      message: outcome === "success" ? "Simulated success" : "Simulated failure",
      utilityref: payment.externalId,
      externalreference: payment.externalId,
      operator: payment.provider,
      reference: `SIM-${Date.now()}`,
      transactionstatus: outcome === "success" ? "success" : "failure",
    });
    console.info(`[simulate] ${payment.externalId} → ${outcome}:`, result.status, result.body);
  } finally {
    await db.$disconnect();
  }
}

main().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
