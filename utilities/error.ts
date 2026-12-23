// Message for a failed request. API errors are codes like "UTR_already_used";
// pass the translation table to show them in the current language.
const getError = (err: any, t?: { [key: string]: string }) => {
  const message: string =
    err?.response?.data?.message || err?.message || String(err ?? "");
  return (t && t[message]) || message;
};

export { getError };
