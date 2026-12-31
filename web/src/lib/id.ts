/** A random id. crypto.randomUUID() exists only on HTTPS and localhost, this works on plain HTTP too. */
export const newId = () =>
  Array.from(crypto.getRandomValues(new Uint8Array(16)), (byte) => byte.toString(16).padStart(2, '0')).join('')
