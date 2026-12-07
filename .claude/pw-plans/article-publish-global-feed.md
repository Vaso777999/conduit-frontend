# Coverage Plan: Authenticated user publishes an article and sees it in the Global Feed

**Actor:** Standard authenticated user (`tests/user/`, storageState from `auth.setup.ts`)
**Feature area:** Article editor (`/editor`), article page (`/article/:slug`), home page feeds
**Primary goal:** A logged-in user creates an article with title, description, body and 2 tags, is redirected to it, and finds it in the Global Feed on the home page.
**Suggested file:** `tests/user/article-publish.spec.ts` (new)
**Existing related tests:** "Authenticated session is active" (`tests/user/smoke.spec.ts`), which is unrelated to publishing.

## Assumptions

- The "login" step is covered by the `user` project's storageState, so the test starts at `/` already signed in. Login itself is not repeated.
- The backend is the shared `conduit-api.bondaracademy.com`. Titles must be unique per run (e.g. a timestamp suffix) so assertions never match someone else's article.
- A just-published article is the newest, so it appears on page 1 of Global Feed (limit 10, newest first).
- The app has no client-side validation. The editor only blocks double-submit via `isSubmitting`.
- Tags are added with Enter in the tag input, or automatically on Publish (`submitForm` calls `addTag`).
- Created articles should be removed at the end through the UI ("Delete Article"), since the backend is shared.

## Test cases

### Happy path

1. **User can publish an article with two tags and see it in the Global Feed** _(P0)_
   - Pre: signed in. Unique title, description, body and two tags (e.g. `pw-tag-a`, `pw-tag-b`).
   - Steps:
     - Start at home. Click "New Article" in the nav.
     - Fill title, description and body.
     - Type tag 1 and press Enter. Type tag 2 and press Enter.
     - Click "Publish Article".
     - On the article page, click "Home" in the nav, then "Global Feed".
   - Expect:
     - Both tags show as pills in the editor before publishing.
     - URL is `/article/<slug>`. H1 equals the title. Body text and both tags are shown. "Edit Article" and "Delete Article" are visible, since the user is the author.
     - In Global Feed, a preview card with the title shows the description, both tags and the user's username as author.
     - Clicking the card's title opens the same article (cross-page link check).
2. **User can publish an article when the second tag is left in the input (not committed with Enter)** — `submitForm` adds the pending tag _(P1)_
   - Steps: fill the fields, Enter on tag 1, type tag 2 without Enter, click Publish.
   - Expect: the article page shows both tags.

### Edge cases

3. **Duplicate tag is added only once** _(P1)_ — the same tag entered twice gives one pill, and the published article has one tag.
4. **Whitespace-only tag is ignored** _(P2)_ — no pill is created and the input is cleared.
5. **User can remove a tag before publishing** _(P1)_ — click the pill's × icon. The published article does not show that tag.
6. **Markdown in the body renders on the article page** _(P2)_ — e.g. `**bold**` and a `# heading` render as HTML.
7. **Title with special characters and unicode is shown correctly** in the preview and on the article page _(P2)_.
8. **Published article is not in "Your Feed" unless the user follows the author** _(P2, ?)_ — Your Feed is the default tab for signed-in users. The user's own article should not appear there.
9. **Publish button cannot double-submit** _(P2, ?)_ — the form is disabled after the click, so one article is created. Hard to assert reliably in the UI.

### Negative cases

10. **User sees an error when publishing with an empty form** _(P1)_ — the error list shows server messages (e.g. title can't be blank). Stays on `/editor`, with no redirect. The exact text must be confirmed against the API.
11. **User sees an error when the title is missing but other fields are filled** _(P1)_ — same as 10, and the typed values are preserved.
12. **User sees an error when the body or description is missing** _(P2)_.
13. **Guest cannot open the editor** _(P1, `tests/guest/`)_ — start at `/`. "New Article" is not in the nav, and Sign in is shown. Direct `/editor` navigation is excluded by the "always start from home" rule.
14. **Duplicate title** _(P2, ?)_ — depends on whether the API rejects it or generates a slug with a suffix.

## Out of scope

- Login flow itself: covered by `auth.setup.ts` and smoke.
- Server-side validation rules: only the user-visible error is tested.
- Editing and deleting articles beyond cleanup: a separate plan (edit/delete article).
- Comments, favorites, follow: a separate plan.
- Tag count or length limits: the UI has no limits, so there is nothing to observe.
- Network failure on publish: would need mocking.

## Open questions

- Should the happy path delete the article at the end (UI cleanup in `afterEach` or `finally`)? Recommended: yes.
- Confirm the exact API error texts for cases 10-12 (run once manually).
- Locator gaps (the project rules say to add `data-testid` rather than use CSS classes). These are small source changes, so please confirm they are allowed:
  - "Global Feed" and "Your Feed" are `<a>` without `href`, so they have no `link` role. Use `getByText` or add a testid.
  - Article preview cards are `div.article-preview`, which has no `article` role. Add e.g. `data-testid="article-preview"`.
  - Editor tag pills are plain `span` elements. Add e.g. `data-testid="editor-tag-pill"`.
- Should the tests use the POM (`playwright-utils/pages/*` plus the `pom` fixture)? Those files don't exist yet. The existing smoke tests are plain specs.

## Verification (for later test generation)

- Run `npx playwright test --project=user tests/user/article-publish.spec.ts` with `.env.test.local` credentials. Check the HTML report.
- Check that no `pw-` articles are left in the account after the run.
