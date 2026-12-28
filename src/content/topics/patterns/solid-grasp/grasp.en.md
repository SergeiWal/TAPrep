## What GRASP is

GRASP — General Responsibility Assignment Software Patterns — comes from Craig Larman's book *Applying UML and Patterns*. Where GoF patterns are concrete designs, GRASP is a set of nine principles for one recurring question: **which module should own this responsibility?** They are vocabulary for design reviews more than recipes.

## The nine principles

| Principle | Question it answers | Frontend example |
|---|---|---|
| **Information Expert** | Who has the data needed to do this? Give it the job. | The cart model computes its own total instead of the header component summing items |
| **Creator** | Who should create object B? Whoever contains, aggregates or closely uses B. | A form creates its field state; a list creates its row view models |
| **Controller** | Who handles a system event coming from the UI? A non-UI object representing the use case. | A `useCheckout` hook or an epic handles "Pay" clicks; the button only dispatches |
| **Low Coupling** | How to reduce the impact of change? Minimise dependencies between modules. | A feature imports an entity's public API, not its internal files |
| **High Cohesion** | How to keep modules focused? Keep related responsibilities together, unrelated ones apart. | `date-utils` contains date helpers, not also currency formatting |
| **Polymorphism** | How to handle behaviour that varies by type? Give each type its own implementation instead of branching. | A map of renderers per field type instead of a `switch` |
| **Pure Fabrication** | What if no domain object fits? Invent a technical one. | `ApiClient`, `Logger`, a repository — they exist for low coupling, not in the domain |
| **Indirection** | How to decouple two modules? Put an intermediary between them. | An event bus or a store between widgets; an adapter between UI and backend DTOs |
| **Protected Variations** | How to shield code from expected change? Wrap the unstable point in a stable interface. | A `PaymentProvider` interface hides Stripe vs PayPal; a feature flag service hides the vendor |

## How they relate to SOLID

- *Information Expert* and *High Cohesion* lead to the same split as SRP.
- *Polymorphism* and *Protected Variations* are the mechanics behind OCP; Larman notes Protected Variations is essentially the same idea as OCP and information hiding.
- *Indirection* and *Pure Fabrication* are how DIP is implemented: the abstraction is often a fabricated interface.
- *Low Coupling* is the goal behind ISP and DIP.

## A worked example

Where should "the order can be cancelled" live?

```js
// scattered: three components each re-derive the rule
{order.status === 'new' && Date.now() - order.createdAt < 3600_000 && <CancelButton />}

// Information Expert: the order module knows its status and time
export const canCancel = (order, now) =>
  order.status === 'new' && now - order.createdAt < 60 * 60 * 1000;
```

The UI asks; the expert answers. The **Controller** — a `useCancelOrder` hook — handles the click, calls the API through an **Indirection** (an orders API adapter), and updates the store. The button stays a dumb view.

## Trade-offs

Principles pull in different directions. Information Expert may push persistence into a domain object ("the order knows how to save itself"), which hurts cohesion and coupling; Pure Fabrication resolves that with a repository. Indirection lowers coupling but adds hops to follow when debugging. GRASP does not decide for you — it names the forces so you can argue about them.

## Interview questions

- What question does GRASP answer, and how is it different from GoF?
- Explain Information Expert and Controller with a frontend example.
- What is a Pure Fabrication, and why is a repository or an API client one?
- How do Protected Variations and OCP relate?
