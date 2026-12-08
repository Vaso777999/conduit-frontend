import { type Page, expect } from "@playwright/test";

export class HomePage {
  constructor(private page: Page) {}

  async open() {
    await this.page.goto("/");
    await expect(this.page).toHaveURL("/");
  }

  async openGlobalFeed() {
    await this.page.getByText("Global Feed").click();
    await expect(
      this.page.getByTestId("article-preview-card").first(),
    ).toBeVisible();
  }

  async openArticleByTitle(articleTitle: string) {
    await this.page
      .getByTestId("article-preview-card")
      .filter({ hasText: articleTitle })
      .getByRole("heading", { name: articleTitle })
      .click();
    await expect(this.page).toHaveURL(/\/article\/.+/);
  }

  async openFirstArticle(): Promise<string> {
    const firstArticleHeading = this.page
      .getByTestId("article-preview-card")
      .first()
      .getByRole("heading");
    await expect(firstArticleHeading).toBeVisible();
    const articleTitleValue = (await firstArticleHeading.textContent())!.trim();
    await firstArticleHeading.click();
    await expect(this.page).toHaveURL(/\/article\/.+/);
    return articleTitleValue;
  }

  async expectHomePageOpen() {
    await expect(this.page).toHaveURL("/");
  }

  async expectArticlePreview(
    articleTitle: string,
    articleDescription: string,
    tags: string[],
    authorUsername: string,
  ) {
    const articleCard = this.page
      .getByTestId("article-preview-card")
      .filter({ hasText: articleTitle });
    await expect(
      articleCard.getByRole("heading", { name: articleTitle }),
    ).toBeVisible();
    await expect(articleCard).toContainText(articleDescription);
    for (const tag of tags) {
      await expect(articleCard.getByText(tag, { exact: true })).toBeVisible();
    }
    await expect(
      articleCard.getByRole("link", { name: authorUsername }),
    ).toBeVisible();
  }
}
