import { test } from "../../playwright-utils/fixtures";

test.describe("Article comments", () => {
  test.beforeEach(async ({ pom }) => {
    await pom.homePage.open();
  });

  test("User can add a comment to the first article and delete it", async ({
    pom,
  }) => {
    const commentText = `pw-comment-${Date.now()}`;
    await pom.homePage.openGlobalFeed();
    const articleTitleValue = await pom.homePage.openFirstArticle();
    await pom.articlePage.expectArticleTitle(articleTitleValue);
    await pom.articlePage.postComment(commentText);
    await pom.articlePage.expectComment(commentText);
    await pom.articlePage.deleteComment(commentText);
    await pom.articlePage.expectCommentRemoved(commentText);
    await pom.articlePage.expectArticleTitle(articleTitleValue);
  });
});
