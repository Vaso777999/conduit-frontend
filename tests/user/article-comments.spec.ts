import { test, expect } from "@playwright/test";

test.describe("Article comments", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/");
  });

  test("User can add a comment to the first article and delete it", async ({
    page,
  }) => {
    const commentText = `pw-comment-${Date.now()}`;
    await page.getByText("Global Feed").click();
    const firstArticleHeading = page
      .getByTestId("article-preview-card")
      .first()
      .getByRole("heading");
    await expect(firstArticleHeading).toBeVisible();
    const articleTitleValue = (await firstArticleHeading.textContent())!.trim();
    await firstArticleHeading.click();
    await expect(
      page.getByRole("heading", { level: 1, name: articleTitleValue }),
    ).toBeVisible();
    await page.getByPlaceholder("Write a comment...").fill(commentText);
    await page.getByRole("button", { name: "Post Comment" }).click();
    const postedComment = page.locator("app-article-comment", {
      hasText: commentText,
    });
    await expect(postedComment).toBeVisible();
    await expect(postedComment).toContainText(commentText);
    await postedComment.locator("i.ion-trash-a").click();
    await expect(postedComment).toBeHidden();
    await expect(
      page.getByRole("heading", { level: 1, name: articleTitleValue }),
    ).toBeVisible();
  });
});
