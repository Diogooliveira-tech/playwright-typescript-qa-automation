import type { Locator, Page } from '@playwright/test';

export class LoginPage {
  readonly emailInput: Locator;
  readonly passwordInput: Locator;
  readonly submitButton: Locator;

  constructor(private readonly page: Page) {
    // ID selector.
    this.emailInput = page.locator('#email');
    // ID selector.
    this.passwordInput = page.locator('#password');
    // CSS class selector from the real Bootstrap button rendered by ServeRest.
    this.submitButton = page.locator('.btn-primary');
  }

  async goto(): Promise<void> {
    await this.page.goto('/login');
  }

  async login(email: string, password: string): Promise<void> {
    await this.emailInput.fill(email);
    await this.passwordInput.fill(password);
    await this.submitButton.click();
    await this.page.waitForURL('**/admin/home');
  }
}
