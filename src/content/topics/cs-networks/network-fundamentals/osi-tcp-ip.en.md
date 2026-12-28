## Why layers

Networking is split into layers so that each one solves one problem and relies only on the service of the layer below. HTTP does not care whether bytes travel over Wi-Fi or fibre; Ethernet does not care whether it carries a web page or a video call. Two models describe the split: the seven-layer **OSI** reference model, used mostly as vocabulary, and the four-layer **TCP/IP** model, which matches how the internet is actually built.

## The two models side by side

| OSI layer | Responsibility | TCP/IP layer | Examples | Unit |
|---|---|---|---|---|
| 7 Application | meaning of the data for the program | Application | HTTP, DNS, WebSocket, SMTP | message |
| 6 Presentation | encoding, compression, encryption | Application | TLS*, character sets, gzip | |
| 5 Session | dialogue, sessions, resumption | Application | TLS sessions*, RPC sessions | |
| 4 Transport | process-to-process delivery, reliability, ports | Transport | TCP, UDP, QUIC** | segment / datagram |
| 3 Network | addressing and routing between networks | Internet | IP (v4, v6), ICMP | packet |
| 2 Data link | delivery within one local network, MAC addresses | Link | Ethernet, Wi-Fi (802.11), ARP | frame |
| 1 Physical | bits as signals | Link | copper, fibre, radio | bit |

\* TLS does not fit neatly: it runs on top of TCP and below HTTP, so it is described as layer 4.5, "presentation" or simply part of the application layer.
\** QUIC runs over UDP but provides transport features (streams, reliability, congestion control) itself, in user space.

The TCP/IP model merges OSI layers 5–7 into one application layer and layers 1–2 into one link layer. In interviews "layer 4" and "layer 7" are used as OSI numbers: an **L4 load balancer** routes TCP/UDP connections by IP and port without looking inside; an **L7 load balancer** or reverse proxy understands HTTP and can route by path, host or cookie, terminate TLS and cache.

## Encapsulation

Each layer wraps the data from the layer above with its own header (and sometimes a trailer):

```
HTTP message:                         GET /index.html HTTP/1.1 ...
TCP segment:              [TCP hdr: src port 52814, dst port 443][ HTTP ... ]
IP packet:      [IP hdr: src 192.168.1.20, dst 93.184.215.14][ TCP ... ]
Ethernet frame: [Eth hdr: MACs][ IP ... ][FCS]
```

On the way down the sender adds headers; each router along the path strips and rebuilds the link-layer frame but keeps the IP packet (decrementing its TTL); the receiver strips headers on the way up and hands the HTTP message to the process listening on port 443. A **router** works at layer 3, a **switch** at layer 2, a **hub** (rare today) at layer 1.

The sizes matter: Ethernet's typical **MTU** is 1500 bytes, so an IP packet carries at most about 1460 bytes of TCP payload (the MSS). Larger HTTP responses are split into many segments, which is why the TCP congestion window and the round-trip time dominate page load times.

## What a frontend engineer meets at each layer

| Layer | Where it shows up |
|---|---|
| Application | HTTP methods, headers, status codes, caching, cookies, WebSocket frames, DNS lookups |
| Presentation/TLS | `https`, certificates, mixed-content errors, HSTS, compression (`gzip`, `br`) |
| Transport | connection reuse, `keep-alive`, head-of-line blocking, the cost of new connections, QUIC in HTTP/3 |
| Network | IP addresses, CORS is **not** here (it is HTTP), CDN anycast, geolocation by IP |
| Link/Physical | mobile networks with high latency and loss, which is why performance budgets assume slow 4G |

DevTools' Network panel timing breakdown maps neatly onto layers: *DNS lookup* (application protocol used to find the IP), *Initial connection* (TCP handshake), *SSL* (TLS handshake), *Request sent* and *Waiting for server response* (HTTP), *Content download* (transport throughput).

## Common confusions

- "HTTP is layer 7, so CORS/TLS errors are network errors" — CORS is enforced by the browser on HTTP responses; a CORS failure means the network worked.
- Ports are a **transport-layer** concept: IP delivers a packet to a host, TCP/UDP port numbers deliver it to a process.
- A **socket** is the operating-system endpoint for a connection, identified by protocol, local IP and port, remote IP and port.
- The OSI model is a teaching model; no real protocol stack implements all seven layers separately.

## Interview questions

- Name the OSI layers and map them onto the TCP/IP model.
- What is encapsulation? What does a router change in a packet and what does it leave alone?
- What is the difference between an L4 and an L7 load balancer?
- At which layer do TLS and QUIC sit, and why is that debatable?
- Which phases in the DevTools timing panel correspond to which layers?
