## The idea

Hand-tuning a prompt is a search done by a human: change a sentence, try a few inputs, keep what "feels better". **Automatic prompt optimisation** turns that into an explicit search with three ingredients:

1. **A program** — the prompt or chain of prompts with the parts that may change (instructions, few-shot examples, output format).
2. **A metric** — a function `metric(example, output) → number` that scores one output: exact match, a test passing, a rubric judged by another model.
3. **Data** — labelled examples split into sets with different jobs.

The optimiser proposes candidates, scores them with the metric on training data and keeps the best. Nothing magical happens: it is only as good as the metric and the data.

## DSPy-style optimisers

DSPy popularised this framing: you declare *what* a module should do (a signature such as `question -> answer`) and an optimiser compiles the concrete prompt. Typical moves an optimiser makes:

- **Bootstrapping demos** — run the program on training inputs, keep the traces whose outputs pass the metric, and insert them as few-shot examples.
- **Instruction proposal** — ask a model to write candidate instructions from the task description and successful/failed traces, then search over combinations of instructions and demos.
- **Reflective evolution** — read the traces of failures, have a model propose an edited prompt that addresses them, keep edits that score better.

The vocabulary differs between libraries, but the loop is the same: propose → evaluate on data → select.

## Evolutionary prompt search

Evolutionary methods keep a **population** of prompts. Each generation:

```js
function evolve(population, { mutate, score, generations, keep }) {
  for (let g = 0; g < generations; g++) {
    const children = population.flatMap((prompt) => mutate(prompt)); // LLM rewrites
    const ranked = [...population, ...children]
      .map((prompt) => ({ prompt, fitness: score(prompt) })) // metric on the train set
      .sort((a, b) => b.fitness - a.fitness);
    population = ranked.slice(0, keep).map((item) => item.prompt);
  }
  return population[0];
}
```

Mutation is usually an LLM call ("rewrite this instruction to be more specific about the output format"); crossover can merge parts of two prompts. Keeping several survivors avoids collapsing onto one local optimum early.

## Train, dev and holdout

The biggest risk is **overfitting the prompt to the examples it was tuned on**. A search over hundreds of candidates will find one that happens to fit the training set's quirks. Split the data by role:

| Set | Used for | Rule |
|---|---|---|
| Train | Bootstrapping demos, scoring candidates during search | The optimiser sees it freely |
| Dev (validation) | Choosing between finalists, early stopping | Seen only through scores |
| Holdout (test) | The final go/no-go number | Touched **once** per decision, never used to choose |

If you pick the winner by its holdout score, the holdout stops being a holdout: you have selected on it. Compare the winner with the current production prompt on the same holdout; ship only when it is better there, not merely on train.

Other practical points:

- The holdout must look like production traffic, including hard and rare cases, not just the easy majority.
- Small sets make scores noisy: a 3-point gain on 40 examples is one example flipping. Look at per-case diffs, not only the average.
- Re-run the optimiser when the model changes; an optimised prompt is tuned to one model.
- Few-shot demos copied from training data can leak answers into the holdout if the same documents appear in both; deduplicate before splitting.

## When to optimise automatically

It pays off when you have a trustworthy metric and at least dozens of representative examples, and the task is stable enough that the investment survives. It does not fix a vague task definition: if humans disagree about what a good answer is, the optimiser will learn the noise.

## Interview questions

- What are the three inputs of an automatic prompt optimiser, and which one usually limits quality?
- Why must the holdout set not be used to pick the best candidate?
- How does bootstrapping few-shot demos work, and how can it leak answers?
- How would you tell a real improvement from noise on a small evaluation set?
- When is evolutionary search worth its cost compared with manual iteration?
