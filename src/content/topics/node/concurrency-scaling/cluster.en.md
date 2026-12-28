## One process, one core

A Node.js process runs JavaScript on one thread, so it loads one CPU core. On an eight-core machine a single process leaves seven idle. The `node:cluster` module addresses this within one machine: it starts several Node.js processes that listen on **the same port**.

```js
import cluster from 'node:cluster';
import http from 'node:http';
import { availableParallelism } from 'node:os';

if (cluster.isPrimary) {
  for (let i = 0; i < availableParallelism(); i++) cluster.fork();

  cluster.on('exit', (worker, code, signal) => {
    console.log(`worker ${worker.process.pid} died (${signal ?? code}), restarting`);
    cluster.fork();
  });
} else {
  http.createServer((req, res) => res.end(`pid ${process.pid}\n`)).listen(3000);
}
```

The same file runs twice in different roles: in the **primary process** (`cluster.isPrimary`; the old name `isMaster` is deprecated) and in **worker processes**. Workers are created with `child_process.fork()`, so each has its own memory, its own event loop and its own V8 instance.

## How connections are distributed

Normally two processes cannot listen on one port. In a cluster, `listen()` in a worker actually goes through the primary, and the documentation describes two distribution methods:

1. **Round-robin** (the default everywhere except Windows). The primary accepts connections itself and hands them to workers in turn. Load is spread evenly.
2. **Shared socket.** The primary creates the listening socket and sends it to the workers, which accept connections themselves. In practice the operating system distributes connections unevenly, and most of them can land on two or three processes.

The policy is set with `cluster.schedulingPolicy` (`SCHED_RR` or `SCHED_NONE`) or the `NODE_CLUSTER_SCHED_POLICY` environment variable.

## Processes share no state

Each worker is a separate program. Everything held in memory is per process:

- in-memory sessions: a user logged in through process A, the next request lands on process B — no session;
- in-memory caches are duplicated and drift apart;
- WebSocket rooms and rate-limit counters see only their share of clients.

There are two fixes. The first is to move state out: sessions and cache in Redis, events between processes over pub/sub. The second is **sticky sessions**: route all requests of one client to one process (by IP or cookie). Sticky sessions are needed, for example, for Socket.IO with long polling, where several HTTP requests form one logical connection. The built-in round-robin cannot do that — you need an external load balancer or a dedicated library.

## Reliability and zero-downtime updates

The primary does little besides management, so it rarely crashes. When a worker dies (an uncaught exception, a memory leak), the primary receives `'exit'` and starts a replacement. The other processes keep serving traffic.

The same mechanism gives **zero-downtime restarts**: workers are restarted one at a time — `worker.disconnect()` waits for current connections to finish, then a new process starts with the new code. That is how PM2's cluster mode works.

## Cluster, PM2 or containers

| Option | How it scales | When it fits |
|---|---|---|
| `node:cluster` | Processes on one machine, a shared port | A single VM or bare metal without an orchestrator |
| PM2 cluster mode | The same, plus process management and restarts | Classic server deployments |
| Several containers behind a load balancer | Replicas across machines | Kubernetes, Docker Swarm, ECS |

In a container environment the accepted approach is **one Node.js process per container**, scaled by the number of replicas. The orchestrator already restarts failed instances, balances load and rolls out new versions; a cluster inside a container duplicates those functions, complicates memory and CPU limit accounting and gets in the way of proper signal handling. The `cluster` module stays useful where there is no orchestrator.

Keep in mind that a cluster, like workers, does not make an individual request faster. It raises throughput by handling more requests in parallel on different cores.

## Interview questions

- How do several processes in a cluster listen on one port?
- Which connection distribution strategies does `cluster` have, and how do they differ?
- Why do in-memory sessions break in a cluster, and how do you fix it?
- What are sticky sessions, and when are they needed?
- Do you need `cluster` inside a container in Kubernetes? Why?
