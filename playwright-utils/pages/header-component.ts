import { type Page, expect } from "@playwright/test";

export class HeaderComponent {
  constructor(private page: Page) {}

  async openNewArticle() {
    await this.page
      .getByRole("navigation")
      .getByRole("link", { name: "New Article" })
      .click();
    await expect(this.page).toHaveURL(/\/editor$/);
  }

  async openHome() {
    await this.page
      .getByRole("navigation")
      .getByRole("link", { name: "Home" })
      .click();
    await expect(this.page).toHaveURL("/");
  }

  async readUsername(): Promise<string> {
    const usernameLink = this.page.getByTestId("nav-username-link");
    await expect(usernameLink).toBeVisible();
    return (await usernameLink.textContent())!.trim();
  }

  async expectAuthenticatedSession() {
    await expect(
      this.page
        .getByRole("navigation")
        .getByRole("link", { name: "New Article" }),
    ).toBeVisible();
    await expect(
      this.page.getByRole("navigation").getByRole("link", { name: "Sign in" }),
    ).toBeHidden();
  }
}
