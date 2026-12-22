// Bank account for transfers (server-only). Configure in .env.local:
//   BANK_ACCOUNT_NAME=Your Shop Pvt Ltd
//   BANK_ACCOUNT_NUMBER=123456789012
//   BANK_IFSC=HDFC0001234
//   BANK_NAME=HDFC Bank, MG Road Branch   (optional)
export interface BankTransferDetails {
  accountName: string;
  accountNumber: string;
  ifsc: string;
  bankName: string;
  amount: string; // "123456.00"
  remarks: string; // what the customer should write in the transfer remarks
}

export function getBankConfig() {
  const accountName = process.env.BANK_ACCOUNT_NAME?.trim();
  const accountNumber = process.env.BANK_ACCOUNT_NUMBER?.trim();
  const ifsc = process.env.BANK_IFSC?.trim().toUpperCase();
  if (!accountName || !accountNumber || !ifsc) return null;
  return {
    accountName,
    accountNumber,
    ifsc,
    bankName: process.env.BANK_NAME?.trim() || "",
  };
}

export function buildBankTransfer(order: {
  ref: string;
  amountTotal: number;
}): BankTransferDetails | null {
  const config = getBankConfig();
  if (!config) return null;
  return {
    ...config,
    amount: order.amountTotal.toFixed(2),
    remarks: order.ref,
  };
}
