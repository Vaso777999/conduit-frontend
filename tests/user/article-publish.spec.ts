import { test } from "../../playwright-utils/fixtures";

test.describe("Article publishing", () => {
  test.beforeEach(async ({ pom }) => {
    await pom.homePage.open();
  });

  test("User can publish an article with two tags and see it in the Global Feed", async ({
    pom,
  }) => {
    const uniqueSuffix = Date.now();
    const articleTitle = `pw-article-${uniqueSuffix}`;
    const articleDescription = `pw-description-${uniqueSuffix}`;
    const articleBody = `pw-body-${uniqueSuffix}`;
    const tags = [`pw-tag-a-${uniqueSuffix}`, `pw-tag-b-${uniqueSuffix}`];
    const usernameValue = await pom.headerComponent.readUsername();
    await pom.headerComponent.openNewArticle();
    await pom.editorPage.publishArticle({
      title: articleTitle,
      description: articleDescription,
      body: articleBody,
      tags,
    });
    await pom.articlePage.expectArticleTitle(articleTitle);
    await pom.articlePage.expectArticleContent(articleBody, tags);
    await pom.articlePage.expectOwnerControlsVisible();
    await pom.headerComponent.openHome();
    await pom.homePage.openGlobalFeed();
    await pom.homePage.expectArticlePreview(
      articleTitle,
      articleDescription,
      tags,
      usernameValue,
    );
    await pom.homePage.openArticleByTitle(articleTitle);
    await pom.articlePage.expectArticleTitle(articleTitle);
    await pom.articlePage.deleteArticle();
  });

  test("User sees the article body rendered from markdown", async ({ pom }) => {
    const uniqueSuffix = Date.now();
    const headingText = `Heading ${uniqueSuffix}`;
    const boldText = `Bold ${uniqueSuffix}`;
    await pom.headerComponent.openNewArticle();
    await pom.editorPage.publishArticle({
      title: `pw-markdown-${uniqueSuffix}`,
      description: `pw-description-${uniqueSuffix}`,
      body: `# ${headingText}\n\n**${boldText}**`,
      tags: [],
    });
    await pom.articlePage.expectRenderedMarkdown(headingText, boldText);
    await pom.articlePage.deleteArticle();
  });

  test("User sees an error when publishing an empty article", async ({
    pom,
  }) => {
    await pom.headerComponent.openNewArticle();
    await pom.editorPage.submitEmptyArticle();
    await pom.editorPage.expectErrorMessage("title can't be blank");
    await pom.editorPage.expectEditorOpen();
  });
});
