import { test, expect } from "@playwright/test";

test.describe("Article publishing", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/");
  });

  test("User can publish an article with two tags and see it in the Global Feed", async ({
    page,
  }) => {
    const uniqueSuffix = Date.now();
    const articleTitle = `pw-article-${uniqueSuffix}`;
    const articleDescription = `pw-description-${uniqueSuffix}`;
    const articleBody = `pw-body-${uniqueSuffix}`;
    const firstTag = `pw-tag-a-${uniqueSuffix}`;
    const secondTag = `pw-tag-b-${uniqueSuffix}`;
    const usernameLink = page.getByRole("navigation").getByRole("link").last();
    await expect(usernameLink).toBeVisible();
    const usernameValue = (await usernameLink.textContent())!.trim();
    await page
      .getByRole("navigation")
      .getByRole("link", { name: "New Article" })
      .click();
    await page.getByPlaceholder("Article Title").fill(articleTitle);
    await page
      .getByPlaceholder("What's this article about?")
      .fill(articleDescription);
    await page
      .getByPlaceholder("Write your article (in markdown)")
      .fill(articleBody);
    await page.getByPlaceholder("Enter tags").fill(firstTag);
    await page.getByPlaceholder("Enter tags").press("Enter");
    await page.getByPlaceholder("Enter tags").fill(secondTag);
    await page.getByPlaceholder("Enter tags").press("Enter");
    await expect(page.getByTestId("editor-tag-pill")).toHaveText([
      firstTag,
      secondTag,
    ]);
    await page.getByRole("button", { name: "Publish Article" }).click();
    await expect(page).toHaveURL(/\/article\/.+/);
    await expect(
      page.getByRole("heading", { level: 1, name: articleTitle }),
    ).toBeVisible();
    await expect(page.getByTestId("article-body-content")).toContainText(
      articleBody,
    );
    await expect(page.getByText(firstTag, { exact: true })).toBeVisible();
    await expect(page.getByText(secondTag, { exact: true })).toBeVisible();
    await expect(
      page.getByRole("link", { name: "Edit Article" }).first(),
    ).toBeVisible();
    await expect(
      page.getByRole("button", { name: "Delete Article" }).first(),
    ).toBeVisible();
    await page
      .getByRole("navigation")
      .getByRole("link", { name: "Home" })
      .click();
    await page.getByText("Global Feed").click();
    const articleCard = page
      .getByTestId("article-preview-card")
      .filter({ hasText: articleTitle });
    await expect(
      articleCard.getByRole("heading", { name: articleTitle }),
    ).toBeVisible();
    await expect(articleCard).toContainText(articleDescription);
    await expect(
      articleCard.getByText(firstTag, { exact: true }),
    ).toBeVisible();
    await expect(
      articleCard.getByText(secondTag, { exact: true }),
    ).toBeVisible();
    await expect(
      articleCard.getByRole("link", { name: usernameValue }).first(),
    ).toBeVisible();
    await articleCard.getByRole("heading", { name: articleTitle }).click();
    await expect(
      page.getByRole("heading", { level: 1, name: articleTitle }),
    ).toBeVisible();
    await page.getByRole("button", { name: "Delete Article" }).first().click();
    await expect(page).toHaveURL("/");
  });

  test("User sees the article body rendered from markdown", async ({
    page,
  }) => {
    const uniqueSuffix = Date.now();
    const articleTitle = `pw-markdown-${uniqueSuffix}`;
    const headingText = `Heading ${uniqueSuffix}`;
    const boldText = `Bold ${uniqueSuffix}`;
    await page
      .getByRole("navigation")
      .getByRole("link", { name: "New Article" })
      .click();
    await page.getByPlaceholder("Article Title").fill(articleTitle);
    await page
      .getByPlaceholder("What's this article about?")
      .fill(`pw-description-${uniqueSuffix}`);
    await page
      .getByPlaceholder("Write your article (in markdown)")
      .fill(`# ${headingText}\n\n**${boldText}**`);
    await page.getByRole("button", { name: "Publish Article" }).click();
    await expect(page).toHaveURL(/\/article\/.+/);
    await expect(
      page
        .getByTestId("article-body-content")
        .getByRole("heading", { level: 1, name: headingText }),
    ).toBeVisible();
    await expect(
      page.getByTestId("article-body-content").locator("strong"),
    ).toHaveText(boldText);
    await page.getByRole("button", { name: "Delete Article" }).first().click();
    await expect(page).toHaveURL("/");
  });

  test("User sees an error when publishing an empty article", async ({
    page,
  }) => {
    await page
      .getByRole("navigation")
      .getByRole("link", { name: "New Article" })
      .click();
    await page.getByRole("button", { name: "Publish Article" }).click();
    await expect(page.getByTestId("error-messages-list")).toContainText(
      "title can't be blank",
    );
    await expect(page).toHaveURL(/\/editor$/);
  });
});
