// Loads a third-party script once (Razorpay Checkout, PayPal JS SDK).
const pending = new Map<string, Promise<void>>();

export function loadScript(src: string): Promise<void> {
  if (typeof window === "undefined") return Promise.reject(new Error("No window"));
  const existing = pending.get(src);
  if (existing) return existing;
  const promise = new Promise<void>((resolve, reject) => {
    const el = document.createElement("script");
    el.src = src;
    el.async = true;
    el.onload = () => resolve();
    el.onerror = () => {
      pending.delete(src);
      el.remove();
      reject(new Error(`Could not load ${src}`));
    };
    document.body.appendChild(el);
  });
  pending.set(src, promise);
  return promise;
}
