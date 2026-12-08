import { type Page, expect } from "@playwright/test";

export type ArticleInput = {
  title: string;
  description: string;
  body: string;
  tags: string[];
};

export class EditorPage {
  constructor(private page: Page) {}

  async publishArticle(article: ArticleInput) {
    await this.page.getByPlaceholder("Article Title").fill(article.title);
    await this.page
      .getByPlaceholder("What's this article about?")
      .fill(article.description);
    await this.page
      .getByPlaceholder("Write your article (in markdown)")
      .fill(article.body);
    for (const tag of article.tags) {
      await this.page.getByPlaceholder("Enter tags").fill(tag);
      await this.page.getByPlaceholder("Enter tags").press("Enter");
    }
    await expect(this.page.getByTestId("editor-tag-pill")).toHaveText(
      article.tags,
    );
    await this.page.getByRole("button", { name: "Publish Article" }).click();
    await expect(this.page).toHaveURL(/\/article\/.+/);
  }

  async submitEmptyArticle() {
    await this.page.getByRole("button", { name: "Publish Article" }).click();
    await expect(this.page.getByTestId("error-messages-list")).toBeVisible();
  }

  async expectErrorMessage(message: string) {
    await expect(this.page.getByTestId("error-messages-list")).toContainText(
      message,
    );
  }

  async expectEditorOpen() {
    await expect(this.page).toHaveURL(/\/editor$/);
  }
}
