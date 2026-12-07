/**
 * Read the address supplied by the trusted deployment proxy. The proxy must
 * overwrite x-real-ip; when only X-Forwarded-For is available, use its rightmost
 * hop because forwarding proxies append the connecting address there.
 */
export function getClientAddress(headers: Headers) {
  const address = headers.get("x-real-ip")?.trim()
    || headers.get("x-forwarded-for")?.split(",").at(-1)?.trim()
    || "unknown";
  return address.slice(0, 128);
}
