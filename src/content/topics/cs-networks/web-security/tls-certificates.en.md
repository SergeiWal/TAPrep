## What TLS provides

TLS (Transport Layer Security) sits between TCP and HTTP and gives three guarantees:

- **confidentiality**: nobody on the path can read the data;
- **integrity**: nobody can modify it undetected;
- **authentication**: the client knows it is talking to the real `bank.example`, not an impostor, thanks to the server's certificate.

HTTPS is HTTP inside TLS. Browsers require it for HTTP/2 and HTTP/3, service workers, geolocation, clipboard and most powerful APIs ("secure contexts").

## The TLS 1.3 handshake

TLS 1.3 (RFC 8446) completes a full handshake in **one round trip**:

```
Client                                              Server
ClientHello
  + supported versions, cipher suites
  + key_share (client's ephemeral ECDHE public key)
  + server_name (SNI), ALPN (h2, http/1.1)   ───────▶
                                                    ServerHello + key_share
                                                    {EncryptedExtensions}
                                                    {Certificate}
                                                    {CertificateVerify}
                                             ◀───── {Finished}
{Finished} + first HTTP request              ───────▶
```

1. The client guesses the key-exchange group and sends its **key share** right away.
2. The server answers with its own key share. Both sides now compute the same shared secret with **ECDHE** (elliptic-curve Diffie-Hellman with ephemeral keys); everything after `ServerHello` (in braces) is encrypted.
3. The server sends its **certificate chain** and a **CertificateVerify** signature made with the certificate's private key over the handshake transcript. That proves it owns the key, so a stolen certificate without the key is useless.
4. `Finished` messages are MACs over the whole handshake; tampering with any earlier message is detected.

Because keys are ephemeral, recording traffic today and stealing the server's private key later does not decrypt it: **forward secrecy**. TLS 1.3 removed the static RSA key exchange that lacked it, along with weak ciphers, compression and renegotiation. Only AEAD ciphers remain (AES-GCM, ChaCha20-Poly1305).

**Session resumption** with a pre-shared key lets a returning client skip certificate exchange, and **0-RTT** lets it send data in the first flight. 0-RTT data can be **replayed** by an attacker, so servers accept only idempotent requests there.

| | TLS 1.2 | TLS 1.3 |
|---|---|---|
| Full handshake | 2 RTT | 1 RTT |
| Resumption | 1 RTT | 1 RTT, or 0-RTT with replay risk |
| Key exchange | RSA or (EC)DHE | (EC)DHE only, forward secrecy always |
| Encrypted handshake | from the end only | everything after ServerHello, including the certificate |
| Ciphers | many, including weak ones | 5 AEAD suites |

**SNI** (Server Name Indication) tells the server which hostname the client wants, so one IP can host many certificates; it is still visible on the wire unless Encrypted Client Hello (ECH) is used. **ALPN** negotiates the application protocol (`h2`) inside the same handshake.

## Certificates and the chain of trust

A certificate (X.509) binds a public key to names, signed by a **certificate authority (CA)**. Browsers check:

1. **The chain**: leaf certificate → one or more **intermediate** certificates → a **root** in the browser's or OS trust store. The server must send the intermediates; a missing intermediate works in some browsers (which cache or fetch it) and fails in others, a classic "works on my machine" bug.
2. **Validity period**: not expired, not yet valid. Lifetimes keep shrinking (Let's Encrypt issues 90-day certificates), which forces automation with the **ACME** protocol.
3. **Name match**: the hostname must match a **Subject Alternative Name** (SAN) entry; the old Common Name field is ignored. A wildcard `*.example.com` matches exactly one label in the leftmost position: `api.example.com` yes, `example.com` and `a.b.example.com` no.
4. **Revocation**: a compromised certificate can be revoked. OCSP lets the browser ask the CA (slow, leaks browsing to the CA), **OCSP stapling** lets the server attach a signed fresh status, and browsers increasingly push compressed revocation lists (CRLSets, CRLite) instead.
5. **Certificate Transparency**: publicly trusted certificates must be logged in append-only public logs, so mis-issued certificates for your domain can be detected. Chrome requires proof of logging (SCTs).

DNS `CAA` records restrict which CAs may issue for a domain.

## Common problems

- **Mixed content**: an HTTPS page loading `http://` scripts or iframes; browsers block active mixed content and upgrade or block images.
- **Certificate errors** (`NET::ERR_CERT_AUTHORITY_INVALID`, expired, name mismatch): never train users to click through; fix the chain, renew automatically, monitor expiry.
- **SSL stripping**: an attacker on the network keeps the victim on `http://` before the redirect to HTTPS; prevented by HSTS (covered with CSRF and clickjacking).
- TLS protects data **in transit** only: it does not stop XSS, a compromised server or malware on the device.

## Interview questions

- What does TLS guarantee, and what does it not protect against?
- Walk through the TLS 1.3 handshake. Why is it one round trip, and what is forward secrecy?
- How does a browser decide that a certificate is valid? What happens if an intermediate is missing?
- Does `*.example.com` match `example.com` or `a.b.example.com`?
- What is the risk of 0-RTT, and what are SNI and ALPN for?
