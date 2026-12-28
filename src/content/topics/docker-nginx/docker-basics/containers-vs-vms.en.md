## A container is a process, not a machine

A container is an ordinary Linux process that the kernel shows a restricted, isolated view of the system. It has its own process list, its own network, its own file system and its own hostname, but every container on a host shares one kernel: the host's. A virtual machine works differently: a hypervisor emulates hardware, and a separate guest kernel with its own OS runs inside.

| | Container | Virtual machine |
|---|---|---|
| Kernel | Shared with the host | Its own guest kernel |
| Isolation boundary | Kernel namespaces and cgroups | Hypervisor and virtual hardware |
| Start-up | Fractions of a second: a process starts | Seconds to minutes: an OS boots |
| Size | Megabytes: the app and its dependencies | Gigabytes: a full OS |
| Different OS | No: a Linux container needs a Linux kernel | Yes: any guest OS |
| Isolation strength | Weaker: a kernel vulnerability affects everyone | Stronger: a separate kernel |

The key consequence: a container does not "boot" and has no kernel or init system of its own. When the container's main process (PID 1 inside it) exits, the container stops.

## Namespaces: what a process can see

A namespace is a kernel mechanism that gives a group of processes their own copy of a global resource. Docker creates a set of namespaces for each container:

- **pid** — its own process numbering; the container's main process sees itself as PID 1 and cannot see host processes;
- **net** — its own network interfaces, routing table and ports; this is why two containers can both listen on port 80;
- **mnt** — its own mount tree; the image's file system becomes the root;
- **uts** — its own hostname;
- **ipc** — its own System V shared memory and message queues;
- **user** — UID mapping: root inside the container can map to an unprivileged user on the host (userns-remap or rootless mode);
- **cgroup** — its own view of the cgroup hierarchy.

```bash
docker run --rm alpine ps    # only ps itself is visible, as PID 1
docker run --rm --pid=host alpine ps | head   # shares the host pid namespace
```

## Cgroups: how much a process can consume

Control groups (cgroups) limit and account for the resources of a group of processes: memory, CPU, process count, I/O. Namespaces answer "what is visible", cgroups answer "how much can be taken".

```bash
docker run --memory=256m --cpus=1.5 --pids-limit=100 my-app
```

When a process exceeds its memory limit, the kernel invokes the OOM killer inside that cgroup and the container exits with code 137. A CPU limit does not kill a process; it slows it down (throttling).

## Who actually starts a container

`docker run` goes through a chain of components:

1. The `docker` CLI sends a request to the `dockerd` daemon over its API.
2. `dockerd` hands the work to **containerd**, the daemon that manages images and container lifecycles.
3. containerd, through a shim, calls **runc**, the low-level runtime that creates the namespaces, configures cgroups and starts the process.

Image and container formats are defined by **OCI** (Open Container Initiative) standards: the image spec and the runtime spec. That is why an image built with Docker runs in Kubernetes on containerd or in Podman.

## Docker on macOS and Windows

Linux containers need a Linux kernel. Docker Desktop on macOS and Windows runs a lightweight Linux virtual machine (on Windows through WSL 2), and containers run inside it. This has practical effects: bind-mounting host files crosses the VM boundary and is slower, and the host's `localhost` is not the VM's network (a container reaches the host through `host.docker.internal`).

## Interview questions

- How does a container differ from a virtual machine, and why does a container start faster?
- Which namespaces does Docker use, and what does each one isolate?
- How do namespaces differ from cgroups? What happens when a container exceeds its memory limit?
- What are containerd, runc and OCI, and why are these layers separate?
- Why does a container stop when its main process exits?
- How does Docker work on macOS if containers need a Linux kernel?
