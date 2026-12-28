## The idea

A hash table maps keys to values with **average O(1)** insert, lookup and delete. It keeps an array of `m` buckets and a **hash function** that turns a key into an integer; the bucket index is `hash(key) mod m`.

A good hash function is deterministic (equal keys give equal hashes), fast, and spreads keys uniformly over the buckets. It does not have to be cryptographic, but for keys an attacker controls (HTTP parameters, JSON keys) a seeded hash matters: otherwise the attacker can send thousands of colliding keys and turn every lookup into a linear scan (a "hash flooding" denial of service).

## Collisions

Two different keys can land in the same bucket; with more keys than buckets it is guaranteed. Two main strategies handle it.

**Separate chaining**: each bucket holds a small list (or tree) of entries.

```js
class HashMap {
  constructor(capacity = 8) { this.buckets = Array.from({ length: capacity }, () => []); this.size = 0; }
  #bucket(key) {
    let h = 0;
    for (const char of String(key)) h = (h * 31 + char.charCodeAt(0)) | 0;
    return this.buckets[Math.abs(h) % this.buckets.length];
  }
  get(key) {
    const entry = this.#bucket(key).find((e) => e[0] === key);
    return entry ? entry[1] : undefined;
  }
  set(key, value) {
    const bucket = this.#bucket(key);
    const entry = bucket.find((e) => e[0] === key);
    if (entry) { entry[1] = value; return; }
    bucket.push([key, value]);
    this.size++;
    if (this.size / this.buckets.length > 0.75) this.#resize();
  }
  #resize() {
    const old = this.buckets.flat();
    this.buckets = Array.from({ length: this.buckets.length * 2 }, () => []);
    for (const [k, v] of old) this.#bucket(k).push([k, v]);
  }
}
```

**Open addressing**: all entries live in the array itself. On a collision the table probes other slots: linear probing (`i + 1, i + 2, …`), quadratic probing, or double hashing. It is cache-friendly but sensitive to clustering, and deletion needs "tombstones" so that later probes do not stop early.

| | Separate chaining | Open addressing |
|---|---|---|
| Storage | buckets point to lists | entries inside the array |
| Load factor | may exceed 1 | must stay below 1 (often ≤ 0.7) |
| Cache behaviour | pointer chasing | contiguous probes |
| Deletion | remove from list | tombstones |
| Used by | Java `HashMap` (lists turn into trees), many textbooks | Python `dict`, Rust `HashMap`, V8 internal tables |

## Load factor and resizing

The **load factor** `α = n / m` is the average number of entries per bucket. With a uniform hash, an unsuccessful lookup in a chained table checks about `α` entries, so keeping `α` bounded keeps operations `O(1)`. When `α` passes a threshold (0.75 in Java's `HashMap`) the table allocates about twice the buckets and **rehashes** every entry, because the index depends on `m`.

A resize is `O(n)`, but it happens after the table has doubled, so the cost spreads into **amortised O(1)** per insert, the same argument as for a dynamic array.

## Worst case

If all keys collide, every operation degrades to `O(n)` with chaining (Java mitigates it by turning long chains into balanced trees, giving `O(log n)`). "O(1)" for hash tables always means average with a good hash.

Hash tables also do **not** keep keys ordered. For "smallest key ≥ x" or range scans use a balanced search tree or a sorted array.

## Hashing in JavaScript

- `Map` and `Set` are hash tables with SameValueZero keys: objects are compared by reference, `NaN` equals `NaN`, and iteration follows insertion order.
- A plain object converts keys to strings (`obj[1]` and `obj['1']` are the same key), inherits from `Object.prototype` unless created with `Object.create(null)`, and orders integer-like keys first. Use `Map` for dynamic keys.
- Two objects with the same content are different keys: `new Set([{ a: 1 }, { a: 1 }]).size === 2`. To deduplicate by content, build a key string such as `${x},${y}`.

```js
function twoSum(nums, target) {
  const indexByValue = new Map();
  for (let i = 0; i < nums.length; i++) {
    const j = indexByValue.get(target - nums[i]);
    if (j !== undefined) return [j, i];
    indexByValue.set(nums[i], i);
  }
  return null;
}
```

## Interview questions

- How does a hash table achieve average `O(1)`, and when does it degrade to `O(n)`?
- Compare separate chaining and open addressing.
- What is the load factor and why does the table resize? Why is the resize cost amortised?
- Why can't a hash table answer "the next key after x" efficiently?
- What is the difference between `Map` and a plain object as a dictionary?
