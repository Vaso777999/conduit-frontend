---
name: pw-refactor-locators
description: Refactor Playwright test locators that use CSS or XPath selectors into user-visible locators (getByRole, getByLabel, getByText, getByPlaceholder) or, when those are impossible, getByTestId backed by a new data-testid in the application source. Verifies the change by running the test, then prints a summary report. Use when the user asks to refactor, modernize, clean up or fix locators, replace CSS/XPath selectors, or make locators more resilient in a Playwright spec or page object.
---

Refactor the CSS and XPath locators in a Playwright test to user-visible locators, following Playwright best practices.

Target: $ARGUMENTS (a spec file, a page object file, or a test title. If empty, use the spec/page-object files with uncommitted changes from `git status`, or ask the user which file to refactor.)

**Never skip `AskUserQuestion` steps in this skill, even if told to work autonomously.**

## Goal

Replace brittle selectors (CSS classes, structural CSS paths, XPath, `#id`, `nth-child`) with locators that mirror what a user sees and what assistive technology exposes. Behavior of the test must not change: same actions, same assertions, same flow.

## Locator priority (highest to lowest)

1. **`getByRole`**: buttons, links, headings, textboxes, checkboxes, etc. Primary approach.
2. **`getByLabel`**: form inputs with an associated label.
3. **`getByText`**: static text content.
4. **`getByPlaceholder`**: inputs without a label.
5. **`getByTestId`**: when semantic locators cannot produce a unique, reliable locator. If `data-testid` does not exist, **add it to the application source code**. Always prefer adding `data-testid` over CSS selectors based on styling classes or structural paths.
6. **CSS selector** (`page.locator(...)`): lowest priority. Acceptable only for stable HTML tags used as structural scoping (e.g. `header`, `nav`, `section`, `footer`). Never use styling class names or structural paths.

```typescript
// GOOD
page.getByRole("textbox", { name: "email" });
page.getByRole("button", { name: "Login", exact: true });
page.getByLabel("Password");
page.locator("header").getByRole("link", { name: "Products" });
page.getByTestId("pricing-card").nth(0);

// BAD
page.locator(".bg-destructive");
page.locator("div > form > input:first-child");
page.locator("//div[@class='card']//button");
```

### Role reference

Only use roles that actually exist on the page. Implicit roles depend on context:

| Role                   | HTML element                        | Notes                                                                                           |
| ---------------------- | ----------------------------------- | ----------------------------------------------------------------------------------------------- |
| `button`               | `<button>`, `<input type="submit">` | Always works                                                                                    |
| `link`                 | `<a href="...">`                    | Must have `href`                                                                                |
| `heading`              | `<h1>`-`<h6>`                       | Use `{ level: n }` to target a level                                                            |
| `textbox`              | `<input type="text">`, `<textarea>` | Also `type="email"`, `type="password"`                                                          |
| `checkbox`             | `<input type="checkbox">`           | Always works                                                                                    |
| `combobox`             | `<select>`                          | Always works                                                                                    |
| `navigation`           | `<nav>`                             | Always works; use to scope to nav menus                                                         |
| `dialog`, `tab`        | Elements with `role` attribute      | Set via `role="dialog"` / `role="tab"`                                                          |
| `table`, `row`, `cell` | `<table>`, `<tr>`, `<td>`           | Always works                                                                                    |
| `article`              | `<article>`                         | Always works                                                                                    |
| `banner`               | `<header>`                          | Only when `<header>` is a direct child of `<body>`; not when nested in section/article/main/nav |
| `contentinfo`          | `<footer>`                          | Same rule as `banner`                                                                           |
| `region`               | `<section>`                         | Only when the section has an accessible name (`aria-label` / `aria-labelledby`)                 |

When `banner` / `contentinfo` will not match, use `page.locator("header")` / `page.locator("footer")` as structural scoping, or scope with `getByRole("navigation")`.

### Rules to apply while rewriting

- **Exact text from source.** Use the exact text found in the application code; never paraphrase. Watch for responsive variants (e.g. `hidden md:flex`) and match the variant visible at the test viewport (Desktop Chrome by default).
- **Uniqueness.** A locator used with `click()`, `fill()`, `check()`, `selectOption()` must resolve to exactly one element. Narrow by chaining from a parent. Locators that intentionally return collections (`all()`, `count()`, `nth()`) need not be unique.
- **Scope to containers.** For repeated UI (cards, rows, list items), scope to the specific container rather than using a bare `.first()`. If the container has no role or unique text, add a `data-testid` to it.
- **Prefer constructor arguments over `.filter()`.** `getByRole("button", { name: "Submit" })` and `page.locator("section", { hasText: "..." })` beat `.filter({ hasText })`. Use `.filter()` only for a second level of filtration.
- **Keep the semantics of the original.** If the old selector pinned an element to a section, the new locator must still pin it there.

## Workflow

### 1. Read the test and inventory locators

Read the target file(s). If the test uses page objects or fixtures (e.g. in `playwright-utils/`), read those too, because locators may live there.

List every locator that is **not** already user-visible. That means anything built with `page.locator(...)`, `$`, `$$`, `//` or `xpath=` selectors, CSS classes, ids, attribute selectors, or structural combinators. Allowed structural scoping with plain tags (`header`, `nav`, `section`, `footer`) is not a violation unless a better role is available.

Record for each: file, line, current selector, and what the step does with it (click, fill, assert, etc.).

If nothing needs refactoring, say so and stop.

### 2. Find each element in the application source

For each locator, locate the element in the application source:

- Search the source for the class, id, text, or structure the selector relies on.
- Read the component template and its child components to understand the real rendered markup, including conditional rendering, loops, and responsive variants.
- Note the element's tag, role (explicit or implicit), accessible name (text content, `aria-label`, associated `<label>`), placeholder, and its parent container.

### 3. Choose the best replacement

Walk down the priority list for each element:

1. Is there a role and accessible name that is unique within the intended scope? Use `getByRole`.
2. A form field with a label? `getByLabel`.
3. Unique static text? `getByText`.
4. Input with a placeholder only? `getByPlaceholder`.
5. None of these gives a unique, reliable locator? Add a `data-testid` and use `getByTestId` (see step 4).
6. Only if a `data-testid` genuinely cannot be added (see "Last resort" below) keep CSS in a named constant.

Do not weaken the test: never pick a locator that matches more elements than the original, and never use dynamic or data-dependent text that changes between runs unless the test already captures that value.

### 4. Add `data-testid` where needed

Edit the application source to add the attribute on the exact element the test interacts with or asserts on.

Naming: the value must name the **element**, using the form `<subject>-<descriptor>-<element>`, so the locator is self-explanatory without opening the source. The suffix is a noun such as `button`, `badge`, `checkmark`, `input`, `dialog`, `card`, `list`, `title`.

```typescript
// BAD: ends with a state or action
page.getByTestId("lesson-completed");

// GOOD: names the element
page.getByTestId("lesson-completed-checkmark");
```

Rules:

- First check whether a suitable `data-testid` already exists in the source or other tests, and reuse it.
- Keep markup, routes, classes, and behavior otherwise unchanged. The only source change is the added attribute.
- For repeated items, put the testid on the repeated container (e.g. `article-preview-card`) and scope inside it with role locators.
- Match the attribute syntax of the framework in use (plain `data-testid="..."` in templates/JSX; for dynamic values use the framework's binding syntax, e.g. `[attr.data-testid]="..."` in Angular).

### 5. Rewrite the locators in the test

Replace each old locator in place with the new user-visible locator or `getByTestId`, **inline in the code**, where it is used. This is the default and expected outcome.

Follow these style rules:

- Do not extract locators into constants unless the locator is repeated **3+ times** in the test, or is **not self-descriptive** and used **2+ times**. Do not create constants that only serve as an intermediate step; inline the chain.
- Reuse an existing constant across the whole test; do not create variants like `*AfterUpdate`.
- Variable names are descriptive, no abbreviations or acronyms. Name a variable after what it holds. Variables holding locators use element-type names (`submitButton`, `articleCards`); variables holding extracted text (`allTextContents()`, `textContent()`, `inputValue()`) end in `Values` or `Texts`.
- **One statement per line.** Do not leave locator chains or `expect(...)` calls wrapped across lines. Do not run a formatter.
- Do not change assertions, waits, test names, or test flow while refactoring, other than what the new locators strictly require.

### 6. Last resort: CSS constant (rare exception)

> **This is the last resort.** Use it only when it is truly impossible to add a `data-testid` or use a user-visible locator, for example the element lives in third-party or generated markup that you cannot edit, or adding an attribute is not permitted. Exhaust steps 3 and 4 first. "It is easier" is not a valid reason.

When it is unavoidable:

- Declare a constant **in the test** (inside the test or its `describe`, near where it is used) holding the CSS locator.
- Name it by the **element's purpose**, descriptively, no abbreviations: `authorAvatar`, `tagInputField`, `commentDeleteIcon`. Not `el1`, `selector`, `cssBtn`, or `tocNav`.
- The name must make the locator self-explanatory without reading the selector.
- Prefer stable attributes and tags over styling classes, and keep the selector as short as possible.
- Add a one-line comment explaining why no user-visible locator or testid was possible.
- Count each such case for the final report and tell the user about it.

```typescript
// No data-testid possible: markup is rendered by a third-party widget
const authorAvatar = page.locator('main header [class*="rounded-full"]');
```

### 7. Run the test

Run the affected test(s) with retries disabled:

```bash
npx playwright test <spec file> --retries 0
```

(Use `-g "<exact test title>"` to run a single test when only one was changed.) If the project has several Playwright projects or env settings, use the project's usual npm script or flags.

If the test **passes**, go to step 8.

If it **fails**:

1. Read the error message and failing line. Typical causes after this refactor: the new locator matches multiple elements (strict mode violation), matches nothing (wrong role or name, hidden responsive variant, text mismatch), or the added `data-testid` is missing because the app was not rebuilt or reloaded.
2. If the cause is not obvious, run with `--trace on` and inspect with the CLI trace tool (`npx playwright trace open <trace.zip>`, `trace actions`, `trace action <n>`, `trace snapshot <n> --name before`, then `trace close`). Never use `show-trace`, because it opens a GUI and blocks.
3. Fix the **locator** (tighten scope, correct name, adjust role) and re-run. Do not paper over a failure by editing assertions, adding timeouts, or adding `waitForTimeout`.
4. If the failure is a genuine application issue rather than a locator problem, stop and explain it to the user instead of guessing.

Repeat until the test passes. If it cannot be made to pass after reasonable effort, report that honestly in the final report.

### 8. Final report (always the very last step)

After the test passes (or after reporting a blocker), give the user a short summary as the final output. Use real counts from the work done:

```
## Locator refactoring report

Files changed:  <test/page-object files> | <app source files>
Tests run:      <test titles>, <passed/failed>

Locators reviewed (CSS/XPath):       N
Converted to user-visible locators:   N
  - getByRole:        N
  - getByLabel:       N
  - getByText:        N
  - getByPlaceholder: N
Converted to getByTestId:             N
data-testid attributes created:       N
  - <testid-value>  ->  <source file>
Kept as CSS constants (last resort):  N
  - <constantName>: <selector> (reason)
Left unchanged (already compliant):   N

Notes: <anything needing the user's attention: reused testids, uncertain choices, blockers>
```

Keep the report brief and factual. Do not commit unless the user asks.
