## Two transport protocols

IP delivers packets **best effort**: they can be lost, duplicated, reordered or corrupted. The transport layer decides what to do about it.

| | TCP | UDP |
|---|---|---|
| Connection | yes, 3-way handshake | no |
| Delivery | reliable, retransmits lost data | best effort, may lose packets |
| Order | in-order byte stream | each datagram independent, any order |
| Message boundaries | none (a byte stream) | preserved (one datagram = one message) |
| Flow and congestion control | built in | none (the application must be careful) |
| Header | 20–60 bytes | 8 bytes |
| Used by | HTTP/1.1, HTTP/2, TLS, SSH, databases | DNS, video calls, games, VoIP, QUIC (HTTP/3) |

## The TCP handshake

Before any data flows, TCP synchronises initial sequence numbers in both directions:

```
Client                                  Server
  SYN, seq=x            ───────────────▶
                        ◀───────────────  SYN-ACK, seq=y, ack=x+1
  ACK, ack=y+1          ───────────────▶
  (data can flow now)
```

This costs **one round trip (RTT)** before the first byte of the request. Over HTTPS, TLS 1.3 adds another round trip (TLS 1.2 added two). With a 100 ms RTT on mobile, a new HTTPS connection costs 200 ms before the request even leaves, which is why connection reuse, `preconnect` and HTTP/3 (which merges the transport and TLS handshakes) matter so much.

Closing uses FIN/ACK in each direction (a "4-way" close). The side that closes first stays in **TIME_WAIT** for twice the maximum segment lifetime so late packets of the old connection are not mistaken for a new one; busy proxies that open many short connections can run out of ephemeral ports because of it.

## Reliability: sequence numbers and ACKs

TCP numbers every **byte**. The receiver acknowledges the next byte it expects (cumulative ACK). If an ACK does not arrive within the retransmission timeout (RTO, derived from measured RTT), the sender retransmits. Three duplicate ACKs for the same byte signal that one segment was lost while later ones arrived, which triggers **fast retransmit** without waiting for the timeout. Checksums catch corruption.

## Flow control

The receiver advertises a **receive window** (`rwnd`): how many bytes it can buffer. The sender never has more than that unacknowledged in flight. A slow reader (a phone parsing a big response) makes the window shrink to zero, and the sender pauses. This protects the **receiver**.

## Congestion control

Congestion control protects the **network**. The sender keeps a **congestion window** (`cwnd`) and sends at most `min(cwnd, rwnd)` unacknowledged bytes. Classic Reno-style behaviour:

1. **Slow start**: start small (modern stacks use an initial window of 10 segments, about 14 KB) and roughly **double** `cwnd` every RTT.
2. When `cwnd` reaches the slow-start threshold `ssthresh`, switch to **congestion avoidance**: grow by about one segment per RTT (additive increase).
3. On loss detected by duplicate ACKs: halve — `ssthresh = cwnd / 2`, `cwnd = ssthresh` (multiplicative decrease, fast recovery).
4. On a retransmission timeout: `ssthresh = cwnd / 2`, `cwnd` back to 1 segment, slow start again.

This **AIMD** sawtooth is why a new connection cannot use the full bandwidth immediately: a 14 KB initial window is why performance guides recommend fitting critical HTML and CSS into the first ~14 KB. Modern algorithms differ in detail — CUBIC (Linux default) grows faster on high-bandwidth links, BBR models bandwidth and RTT instead of reacting to loss — but the idea of probing and backing off stays.

## Head-of-line blocking

TCP delivers a **single ordered byte stream**. If segment 5 is lost, segments 6–20 can arrive and sit in the buffer, but the application receives nothing until 5 is retransmitted. That is **transport-level head-of-line (HOL) blocking**.

- HTTP/1.1 suffers HOL at the HTTP level: one connection handles one request at a time, so browsers open about six connections per origin.
- HTTP/2 multiplexes many streams over one TCP connection, which removes HTTP-level HOL but makes TCP-level HOL worse: one lost packet stalls **all** streams.
- HTTP/3 runs over **QUIC** on UDP. QUIC implements streams itself, so a lost packet only stalls the stream it belongs to.

## When UDP fits

UDP adds only ports and a checksum on top of IP. Applications choose it when:

- **latency beats completeness**: in a video call or a game a retransmitted frame arrives too late to be useful;
- **messages are small and self-contained**: a DNS query fits in one datagram, and a retry is cheaper than a handshake;
- **the application wants its own transport**: QUIC builds reliability, streams, congestion control and TLS 1.3 encryption on UDP, in user space, so it can evolve without OS kernel updates;
- broadcast or multicast is needed.

The browser exposes no raw UDP. Web apps reach it through WebRTC data channels (configurable as unreliable and unordered), HTTP/3, and WebTransport.

## Interview questions

- Walk through the TCP 3-way handshake. What does it cost a new HTTPS connection?
- What is the difference between flow control and congestion control?
- Describe slow start and AIMD. Why does a new connection not use full bandwidth at once?
- What is head-of-line blocking at the TCP level, and how does HTTP/3 avoid it?
- When would you choose UDP over TCP?
