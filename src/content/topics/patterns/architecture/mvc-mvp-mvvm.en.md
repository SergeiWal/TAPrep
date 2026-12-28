## The family

MVC, MVP and MVVM all separate **what the app knows** (Model) from **what the user sees** (View). They differ in the piece in the middle and in who knows whom.

## MVC — Model-View-Controller

Born in Smalltalk-80 (Trygve Reenskaug). The **Model** holds data and rules and notifies observers when it changes. The **View** renders the model and observes it. The **Controller** receives user input and turns it into operations on the model. In classic MVC the view reads the model directly and the controller does not render.

Server frameworks (Rails, Django, Spring MVC) reshaped it: the controller handles an HTTP request, loads models and picks a view template. Backbone.js brought a similar split to the browser.

## MVP — Model-View-Presenter

The **View** becomes passive: it renders what it is told and forwards events. The **Presenter** holds the presentation logic: it reads the model, formats data and calls view methods (`view.showError(msg)`), usually through a view interface. The view does not know the model at all. Because the presenter talks to an interface, it can be unit-tested with a fake view — this testability was the main reason for MVP (Fowler's "Passive View").

## MVVM — Model-View-ViewModel

Introduced by Microsoft for WPF. The **ViewModel** exposes state and commands shaped for the view (`isSubmitDisabled`, `fullName`, `save()`), and a **data binding** mechanism keeps the view in sync automatically — the ViewModel does not reference the view. Knockout, Angular (two-way `[(ngModel)]`) and Vue (`v-model`, reactive state) are MVVM-flavoured.

## Who knows whom

| | View knows | Middle piece knows | Model knows | Sync |
|---|---|---|---|---|
| MVC | Model (reads it), Controller | Model, chooses View | nothing (notifies observers) | observer |
| MVP | Presenter only | View interface + Model | nothing | presenter calls view methods |
| MVVM | ViewModel (via bindings) | Model, **not** the View | nothing | data binding |

## Where React sits

React's original slogan was "the V in MVC". A component is a function of state to UI; it has no opinion about the rest. In practice:

- A **custom hook** works like a ViewModel: it holds state and derived values and exposes commands, while the component binds to them by rendering.

```jsx
function useLoginForm(auth) {                  // ViewModel
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const canSubmit = email.includes('@') && password.length >= 8;
  const submit = () => auth.login(email, password);
  return { email, setEmail, password, setPassword, canSubmit, submit };
}

function LoginForm({ auth }) {                 // View
  const vm = useLoginForm(auth);
  return (
    <form onSubmit={(e) => { e.preventDefault(); vm.submit(); }}>
      <input value={vm.email} onChange={(e) => vm.setEmail(e.target.value)} />
      <button disabled={!vm.canSubmit}>Log in</button>
    </form>
  );
}
```

- Container/presentational components resemble MVP: the container prepares data and passes callbacks; the presentational component is passive.
- Redux plus React is Flux, not MVC: data flows in one direction instead of controllers and views updating models and each other.

## Pitfalls

- **Massive View Controller** (the iOS joke): the middle piece absorbs everything.
- Two-way binding hides **who changed what**; in large apps cascades of bindings become hard to debug — one reason Flux appeared.
- Do not argue labels: the useful question is whether presentation logic is testable without rendering and whether the view is free of business rules.

## Interview questions

- What are the roles of Model, View and Controller in classic MVC?
- How does MVP improve testability compared to MVC?
- What makes MVVM different, and which frameworks follow it?
- Which part of MVC/MVVM does React cover, and how can a custom hook act as a ViewModel?
