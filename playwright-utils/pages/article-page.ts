import { type Page, expect } from "@playwright/test";

export class ArticlePage {
  constructor(private page: Page) {}

  async deleteArticle() {
    await this.page
      .getByTestId("article-banner")
      .getByRole("button", { name: "Delete Article" })
      .click();
    await expect(this.page).toHaveURL("/");
  }

  async postComment(commentText: string) {
    await this.page.getByPlaceholder("Write a comment...").fill(commentText);
    await this.page.getByRole("button", { name: "Post Comment" }).click();
    await expect(
      this.page
        .getByTestId("article-comment-card")
        .filter({ hasText: commentText }),
    ).toBeVisible();
  }

  async deleteComment(commentText: string) {
    const postedComment = this.page
      .getByTestId("article-comment-card")
      .filter({ hasText: commentText });
    await postedComment.getByTestId("comment-delete-icon").click();
    await expect(postedComment).toBeHidden();
  }

  async expectArticleTitle(articleTitle: string) {
    await expect(
      this.page.getByRole("heading", { level: 1, name: articleTitle }),
    ).toBeVisible();
  }

  async expectArticleContent(articleBody: string, tags: string[]) {
    await expect(this.page.getByTestId("article-body-content")).toContainText(
      articleBody,
    );
    for (const tag of tags) {
      await expect(this.page.getByText(tag, { exact: true })).toBeVisible();
    }
  }

  async expectOwnerControlsVisible() {
    await expect(
      this.page
        .getByTestId("article-banner")
        .getByRole("link", { name: "Edit Article" }),
    ).toBeVisible();
    await expect(
      this.page
        .getByTestId("article-banner")
        .getByRole("button", { name: "Delete Article" }),
    ).toBeVisible();
  }

  async expectRenderedMarkdown(headingText: string, boldText: string) {
    await expect(
      this.page
        .getByTestId("article-body-content")
        .getByRole("heading", { level: 1, name: headingText }),
    ).toBeVisible();
    await expect(
      this.page.getByTestId("article-body-content").getByRole("strong"),
    ).toHaveText(boldText);
  }

  async expectComment(commentText: string) {
    await expect(
      this.page
        .getByTestId("article-comment-card")
        .filter({ hasText: commentText }),
    ).toContainText(commentText);
  }

  async expectCommentRemoved(commentText: string) {
    await expect(
      this.page
        .getByTestId("article-comment-card")
        .filter({ hasText: commentText }),
    ).toBeHidden();
  }
}
