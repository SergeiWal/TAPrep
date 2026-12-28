## What DNS does

The Domain Name System maps human-readable names (`www.example.com`) to the data needed to reach a service, most often IP addresses. It is a **distributed, hierarchical, cached** database: no single server knows everything, and answers are cached at every step for a time the owner chooses (TTL).

## The hierarchy

```
                     . (root)
          ┌──────────┼──────────┐
         com        org        io        ← top-level domains (TLD)
          │
       example                           ← second-level domain, delegated to its owner
          │
         www                             ← a name inside the example.com zone
```

- **Root servers** know where the TLD servers are. There are 13 root server identities (`a` to `m.root-servers.net`), each served by many machines worldwide through anycast.
- **TLD servers** (for `.com`, `.org`, country codes) know which **authoritative servers** are responsible for each domain (its NS records).
- **Authoritative servers** hold the actual records of a zone, set by the domain owner, often at a DNS provider such as Cloudflare or Route 53.

## Resolution step by step

When the browser needs `www.example.com`:

1. **Browser cache**, then the **operating system** resolver cache and the `hosts` file.
2. The OS asks a **recursive resolver** (your ISP's, the router's, or a public one like `1.1.1.1` or `8.8.8.8`). The client sends a *recursive* query: "give me the final answer".
3. If the resolver has nothing cached, it performs **iterative** queries:
   - asks a root server → "ask the `.com` TLD servers at …";
   - asks a `.com` server → "ask `ns1.example-dns.com` …";
   - asks the authoritative server → "`www.example.com` A `93.184.215.14`, TTL 300".
4. The resolver caches every answer, including the referrals, for their TTLs, and returns the result.

In practice the root and TLD referrals are almost always cached, so most lookups need at most one trip to the authoritative server, or none. DNS normally uses **UDP port 53**; it falls back to TCP for large responses and zone transfers. A lookup that misses every cache can take tens to hundreds of milliseconds, which is why DNS appears in page load waterfalls.

## Record types

| Type | Contains | Example |
|---|---|---|
| `A` | IPv4 address | `example.com. 300 IN A 93.184.215.14` |
| `AAAA` | IPv6 address | `example.com. 300 IN AAAA 2606:2800:21f:cb07:6820:80da:af6b:8b2c` |
| `CNAME` | alias to another name | `www.example.com. CNAME example.com.` |
| `MX` | mail servers with priorities | `example.com. MX 10 mail.example.com.` |
| `TXT` | free text: SPF, DKIM, domain verification | `"v=spf1 include:_spf.google.com ~all"` |
| `NS` | authoritative servers for a zone | `example.com. NS ns1.provider.net.` |
| `SOA` | zone metadata: primary server, serial, timers, negative-cache TTL | |
| `CAA` | which certificate authorities may issue for the domain | `0 issue "letsencrypt.org"` |
| `SRV`, `HTTPS`/`SVCB` | service location and parameters (the HTTPS record can advertise HTTP/3) | |
| `PTR` | reverse lookup: IP → name | |

A **CNAME** makes a name an alias: the resolver restarts the lookup with the target name and returns the whole chain. A name with a CNAME cannot have other records, so a CNAME is **not allowed at the zone apex** (`example.com` itself needs SOA and NS records). That is a problem when you want the bare domain to point at a CDN or a PaaS hostname; providers solve it with non-standard "CNAME flattening", `ALIAS` or `ANAME` records that resolve the target on the server side and answer with A/AAAA.

## TTL and caching trade-offs

TTL is a lever between **agility** and **load and latency**. A 24-hour TTL means fast cached lookups but a migration takes up to a day to reach everyone; a 60-second TTL makes changes quick but more lookups reach the authoritative servers. A common practice is to lower the TTL a day before a planned migration and raise it afterwards. Negative answers (NXDOMAIN, "no such name") are cached too, for the time set in the SOA record.

## DNS and the frontend

- `<link rel="dns-prefetch" href="https://cdn.example.com">` resolves a third-party origin early; `<link rel="preconnect">` goes further and also opens the TCP and TLS connection. Use preconnect sparingly, for origins needed soon.
- CDNs and load balancers use DNS to steer users: GeoDNS returns different addresses by location, and **anycast** announces the same IP from many locations.
- **Privacy and security**: classic DNS is unencrypted, so networks can see and tamper with lookups. **DNS over HTTPS** (DoH) and **DNS over TLS** (DoT) encrypt queries to the resolver; **DNSSEC** signs records so resolvers can verify authenticity, but does not encrypt.
- **Attacks**: cache poisoning (forging answers to a resolver), DNS hijacking, and DNS rebinding, where a hostile domain first resolves to the attacker's server and then to `127.0.0.1` or a LAN address to reach internal services from a victim's browser. Local dev servers defend against rebinding by checking the `Host` header.

## Interview questions

- Walk through what happens when the browser resolves a name it has never seen.
- What is the difference between a recursive and an iterative query?
- What are A, AAAA, CNAME, MX, TXT and NS records used for?
- Why can't you put a CNAME on the bare domain, and how do providers work around it?
- How do TTLs affect a DNS migration? What do `dns-prefetch` and `preconnect` do?
