## Rate-limiting operators

Four operators limit how often values pass, and interviewers love to ask how they differ. All of them take a duration in milliseconds and an optional scheduler.

| Operator | Emits | Starts its timer | Good for |
|---|---|---|---|
| `debounceTime(t)` | the **last** value after `t` ms of **silence** | on every value (restarts) | search input, resize end, autosave after typing stops |
| `throttleTime(t)` | the **first** value, then ignores the rest for `t` ms | on an emitted value | scroll handlers, button spam |
| `auditTime(t)` | the **last** value at the **end** of a `t`-ms window | on the first value after a quiet period | "latest state, at most every t ms" |
| `sampleTime(t)` | the latest value at **fixed** intervals, if a new one arrived | at subscription, periodic | polling-like snapshots of a fast stream |

## The same input, four outputs

Input: values at frames 0, 1, 2 and 7, with `t = 3`:

```
input:            abc----d----|
debounceTime(3):  -----c----d-|   c after 3 frames of silence (frame 5), d at 10
throttleTime(3):  a------d----|   a passes, b and c fall into its window
auditTime(3):     ---c------d-|   the window opened by a closes at 3 with c; d opens 7–10
sampleTime(3):    ---c-----d--|   samples at 3, 6, 9…: c at 3, nothing new at 6, d at 9
```

Completion differs too: `debounceTime` emits a pending value at once when the source completes; `auditTime` waits for the open window to end, emits the pending value and only then completes; `throttleTime` with the default config drops trailing values.

## `throttleTime` configuration

`throttleTime(t, scheduler, { leading, trailing })` — defaults `{ leading: true, trailing: false }`:

| Config | Behaviour |
|---|---|
| `leading: true, trailing: false` | first value of a burst, rest dropped |
| `leading: false, trailing: true` | last value of each window (similar to `auditTime`) |
| `leading: true, trailing: true` | first value immediately and the last one at the end of the window |

## Buffering and delaying

- `bufferTime(t)` collects values into arrays and emits an array every `t` ms — including empty arrays when nothing arrived.
- `delay(t)` shifts every notification by `t` ms (except `error`, which is delivered immediately); `delay(date)` shifts until a moment.
- `debounce(fn)`, `throttle(fn)`, `audit(fn)` and `sample(notifier$)` are the dynamic versions: the duration is an Observable, not a number.

## Picking the right one

- The user is typing and you want to react when they **stop**: `debounceTime`.
- A noisy stream (mouse move, WebSocket ticks) and you want the **latest** state, at most every *t*: `auditTime` or `throttleTime(t, s, { trailing: true })`.
- An action must happen **immediately** but not more than once per *t* (a button, a scroll trigger): `throttleTime`.
- A snapshot on a **fixed rhythm**, like a chart refresh: `sampleTime`.

A common bug is using `debounceTime` for a continuous stream such as scrolling: if events never stop for `t` ms, `debounceTime` never emits.

## Interview questions

- What is the difference between `debounceTime` and `throttleTime`, and which one fits a search input?
- Why can `debounceTime` never emit for a continuous stream?
- How do `auditTime` and `sampleTime` differ in when they start their timers?
- What happens to a pending value when the source completes, for `debounceTime` and for `auditTime`?
