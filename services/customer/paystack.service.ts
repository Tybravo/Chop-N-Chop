import type PaystackPop from "@paystack/inline-js";

/**
 * How the payment window was left. Only the server can say whether the money arrived.
 * "refused" means that Paystack can't open this payment, so opening it again won't help.
 */
export type PaymentWindowResult = "paid" | "transfer-pending" | "closed" | "refused";

const LOAD_TIMEOUT_MS = 30_000;

// Every instance adds its own hidden window to the page, so one is kept
let instance: PaystackPop | null = null;

async function loadPaystack(): Promise<PaystackPop> {
  // Loaded only here, because the library needs a browser
  instance ??= new (await import("@paystack/inline-js")).default();
  return instance;
}

/**
 * Who waits for the payment that's open now. The library keeps the callbacks from the first time when the same
 * payment is opened again, so the callbacks look up here whom to tell.
 */
let waiting: { loaded: () => void; left: (result: PaymentWindowResult) => void } | null = null;

const CALLBACKS = {
  onLoad: () => waiting?.loaded(),
  onSuccess: () => waiting?.left("paid"),
  onCancel: () => {
    // Pending transfers are first reported as cancelled, so this waits for what may follow
    const current = waiting;
    setTimeout(() => current?.left("closed"));
  },
  onBankTransferConfirmationPending: () => waiting?.left("transfer-pending"),
  onError: (error: { message: string }) => {
    console.error("Paystack refused the payment:", error.message);
    waiting?.left("refused");
    // The library leaves its window open after an error, which would cover the page
    instance?.cancelTransaction(instance.id);
  },
};

/** Opens Paystack's payment window on top of the current page and waits until it is closed again. */
export async function openPaymentWindow(accessCode: string): Promise<PaymentWindowResult> {
  const paystack = await loadPaystack();
  return new Promise((resolve, reject) => {
    // The same as resumeTransaction, which would drop the callback for pending bank transfers
    paystack.newTransaction({ accessCode, ...CALLBACKS } as unknown as Parameters<typeof paystack.newTransaction>[0]);
    const loadTimer = setTimeout(() => {
      reject(new Error("The payment window didn't load in time."));
      paystack.cancelTransaction(paystack.id);
    }, LOAD_TIMEOUT_MS);
    waiting = {
      loaded: () => clearTimeout(loadTimer),
      left: (result) => {
        clearTimeout(loadTimer);
        resolve(result);
      },
    };
  });
}
