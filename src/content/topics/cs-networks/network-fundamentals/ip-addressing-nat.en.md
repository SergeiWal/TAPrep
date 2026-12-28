## IP addresses

An **IPv4** address is 32 bits, written as four decimal octets: `192.168.1.20`. That gives about 4.3 billion addresses, which ran out years ago. An **IPv6** address is 128 bits, written as eight groups of hex digits with leading zeros dropped and one run of zero groups shortened to `::` — `2001:db8::1`. In URLs an IPv6 literal goes in square brackets, because its colons would clash with the port separator: `http://[2001:db8::1]:8080/`.

A computer works with the address as one integer. Converting is plain arithmetic: `192.168.1.20 = 192·2²⁴ + 168·2¹⁶ + 1·2⁸ + 20`. In JavaScript, bit operations work on signed 32-bit integers, so `>>> 0` keeps the result unsigned.

## CIDR: networks and masks

An address is split into a **network prefix** and a **host part**. CIDR notation writes the prefix length after a slash: `192.168.1.0/24` means "the first 24 bits identify the network", so it covers `192.168.1.0`–`192.168.1.255`. The **subnet mask** is the same thing as a bit pattern: `/24` = `255.255.255.0`.

An address belongs to a network when its first `n` bits equal the network's first `n` bits:

```js
const toInt = (ip) => ip.split('.').reduce((acc, part) => ((acc << 8) | Number(part)) >>> 0, 0);

function isInSubnet(ip, cidr) {
  const [base, bitsText] = cidr.split('/');
  const bits = Number(bitsText);
  const mask = bits === 0 ? 0 : (~0 << (32 - bits)) >>> 0;   // careful: x << 32 is x << 0 in JS
  return ((toInt(ip) & mask) >>> 0) === ((toInt(base) & mask) >>> 0);
}
isInSubnet('10.1.2.3', '10.0.0.0/8'); // true
```

| Prefix | Addresses | Typical use |
|---|---|---|
| `/32` | 1 | a single host in allow-lists and firewall rules |
| `/24` | 256 | a small office or a cloud subnet |
| `/16` | 65 536 | a VPC |
| `/8` | 16.7 million | the whole `10.x.x.x` private range |
| `/0` | everything | default route |

Routers forward a packet using **longest-prefix match**: among routes matching the destination, the most specific (longest prefix) wins.

## Special ranges

| Range | Meaning |
|---|---|
| `10.0.0.0/8`, `172.16.0.0/12`, `192.168.0.0/16` | private networks (RFC 1918), not routed on the internet |
| `100.64.0.0/10` | carrier-grade NAT shared space |
| `127.0.0.0/8`, `::1` | loopback (`localhost`) |
| `169.254.0.0/16`, `fe80::/10` | link-local (no DHCP); cloud metadata at `169.254.169.254` |
| `0.0.0.0` | "any address" when a server binds; "this host" as a source |
| `fc00::/7` | IPv6 unique local addresses |

The metadata address matters for security: a server-side request forgery (SSRF) that lets an attacker make your backend fetch `http://169.254.169.254/` can leak cloud credentials. URL validators must resolve and check the destination IP, not just the host string.

## Ports and sockets

IP delivers a packet to a **host**. The transport layer delivers it to a **process** using 16-bit port numbers (0–65535). A TCP connection is identified by a **5-tuple**: protocol, source IP, source port, destination IP, destination port. That is how one server on port 443 can hold thousands of connections: each has a different client IP or port.

| Range | Name | Examples |
|---|---|---|
| 0–1023 | well-known (binding usually needs privileges) | 22 SSH, 53 DNS, 80 HTTP, 443 HTTPS |
| 1024–49151 | registered | 3000, 5432 PostgreSQL, 5173 Vite, 6379 Redis |
| 49152–65535 | dynamic/ephemeral (IANA) | client-side ports chosen by the OS |

Linux by default picks ephemeral ports from 32768–60999.

## NAT

Most home and mobile devices have private addresses. A router performing **NAT** (more precisely PAT, port address translation) rewrites outgoing packets: it replaces the private source address and port with its public address and a free port, and remembers the mapping. Replies to that public port are translated back.

```
Laptop 192.168.1.20:52814  →  Router rewrites to 203.0.113.7:61001  →  Server 93.184.215.14:443
Reply to 203.0.113.7:61001  →  Router looks up mapping  →  192.168.1.20:52814
```

Consequences:

- **Inbound connections fail by default**: an unsolicited packet arriving at the router has no mapping, so it is dropped. That is why devices behind NAT cannot simply run servers.
- **Peer-to-peer is hard**. WebRTC uses ICE: a **STUN** server tells each peer its public address and port, peers try to connect directly (hole punching), and if the NATs are too strict traffic is relayed through a **TURN** server.
- Many users can share one public IP (CGNAT on mobile networks), so rate limiting or banning by IP can hit innocent users.
- Mappings expire when idle, which is one reason long-lived connections (WebSockets) send heartbeats.

IPv6 has enough addresses to avoid NAT, but firewalls still block unsolicited inbound traffic.

## Interview questions

- How many addresses are in a `/24` and a `/16`? Is `172.20.5.1` a private address?
- How do you check whether an IP belongs to a CIDR range?
- What is a 5-tuple, and how can one server port hold thousands of connections?
- How does NAT work and why does it break inbound connections?
- Why does WebRTC need STUN and sometimes TURN?
