## Three ways to shape an API

The same "get a user with their last three orders" can be exposed as REST resources, a GraphQL schema or a gRPC service. They make different trade-offs between simplicity, flexibility, caching and performance.

## REST

REST (Roy Fielding's architectural style) models the system as **resources** identified by URLs and manipulated through the uniform HTTP interface:

```http
GET    /users/42               → the user
GET    /users/42/orders?limit=3 → their orders
POST   /users/42/orders        → create an order (201 + Location)
PATCH  /orders/7               → change an order
DELETE /orders/7               → delete it
```

Constraints: client–server, **stateless** requests (each carries what it needs, e.g. a token), **cacheable** responses, a **uniform interface** (methods, status codes, media types), a layered system. In practice "REST" usually means "resource-oriented JSON over HTTP".

Strengths: uses HTTP fully — caching with `Cache-Control` and ETags at every layer including CDNs, idempotent retries, standard status codes, easy debugging with `curl`, mature tooling (OpenAPI).
Weaknesses: **over-fetching** (the endpoint returns fields you do not need) and **under-fetching** (you need several round trips: user, then orders, then products), plus versioning and endpoint sprawl as clients diversify.

## GraphQL

GraphQL exposes a **typed schema** and a single endpoint; the client sends a query describing exactly the shape it needs:

```graphql
query {
  user(id: 42) {
    name
    orders(last: 3) { id total items { title } }
  }
}
```

The response mirrors the query. Mutations change data; subscriptions push updates (usually over WebSocket).

Strengths: no over- or under-fetching, one round trip for nested data, a schema that doubles as documentation and enables code generation and type-safe clients, evolution by adding fields and deprecating old ones instead of versioning.
Costs:

- **Caching**: queries are usually `POST` to one URL, so HTTP and CDN caching do not work out of the box. Clients (Apollo, Relay, urql) keep a **normalised cache** by type and id. **Persisted queries** (the client sends a hash of a pre-registered query, often via `GET`) restore CDN caching and stop arbitrary queries.
- **N+1 queries** on the server: resolving `orders` for each of 50 users runs 50 database queries. **DataLoader** batches and caches loads within a request.
- **Security and cost**: clients can write expensive deeply nested queries; limit depth and complexity, and disable introspection in production if appropriate.
- **Errors**: a response is usually `200` with an `errors` array and partial `data`, so HTTP-level monitoring sees only success.

## gRPC

gRPC is an RPC framework: you define **services and messages** in Protocol Buffers, and code generators produce typed clients and servers.

```proto
service Users {
  rpc GetUser (GetUserRequest) returns (User);
  rpc WatchOrders (WatchRequest) returns (stream Order);
}
```

It runs over **HTTP/2**, uses compact binary serialisation, and supports four call types: unary, server streaming, client streaming and bidirectional streaming. It is excellent for **service-to-service** communication: fast, strongly typed, with deadlines and cancellation built in.

In the browser, raw gRPC is not possible because web APIs do not expose HTTP/2 framing and trailers. **gRPC-Web** (through a proxy such as Envoy) or the **Connect** protocol bridge the gap, with limited streaming (server streaming only for gRPC-Web).

## Comparison

| | REST | GraphQL | gRPC |
|---|---|---|---|
| Contract | URLs + OpenAPI (optional) | schema (required) | `.proto` files (required) |
| Payload | usually JSON | JSON | Protocol Buffers (binary) |
| Transport | HTTP/1.1+ | HTTP (single endpoint), WebSocket for subscriptions | HTTP/2 |
| Fetching | fixed per endpoint | client chooses fields | fixed per method |
| HTTP caching | natural | needs persisted queries or client cache | not applicable |
| Streaming | SSE or WebSocket separately | subscriptions | native, four modes |
| Browser support | native | native | via gRPC-Web or Connect |
| Typical use | public APIs, CRUD, cacheable content | product frontends with many views, BFF | internal microservices, mobile with strict bandwidth |

## Pagination

| Style | Request | Pros | Cons |
|---|---|---|---|
| Offset/limit | `?offset=40&limit=20` | jump to page N, simple | slow for large offsets; items shift when data changes (duplicates or skips) |
| Cursor (keyset) | `?after=eyJpZCI6NDJ9&limit=20` | stable under inserts, fast with an index | no random access to page N |

REST APIs often return navigation links in the `Link` header (RFC 8288): `Link: <https://api.example.com/items?page=3>; rel="next", <…?page=9>; rel="last"`. GraphQL commonly uses the Relay connection spec (`edges`, `node`, `pageInfo { endCursor hasNextPage }`).

## Interview questions

- What are over-fetching and under-fetching, and how does GraphQL address them?
- Why is HTTP caching harder with GraphQL, and how do persisted queries help?
- What is the N+1 problem in GraphQL resolvers and how does DataLoader solve it?
- When would you choose gRPC, and why can't a browser call gRPC directly?
- Offset versus cursor pagination: what goes wrong with offsets on a live feed?
