const encode = (value) =>
    btoa(JSON.stringify(value)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");

// an unsigned JWT: jwtDecode only reads the payload, it never checks the signature
export const fakeToken = (payload) => `${encode({ alg: "none" })}.${encode(payload)}.signature`;
