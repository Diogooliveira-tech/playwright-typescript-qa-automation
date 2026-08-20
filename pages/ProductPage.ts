import type { Locator, Page } from '@playwright/test';
import type { ProductData } from '../utils/test-data';

export class ProductPage {
  readonly nameInput: Locator;
  readonly priceInput: Locator;
  readonly descriptionInput: Locator;
  readonly quantityInput: Locator;
  readonly submitButton: Locator;
  readonly productTable: Locator;

  constructor(private readonly page: Page) {
    // ID selectors.
    this.nameInput = page.locator('#nome');
    this.priceInput = page.locator('#price');
    this.descriptionInput = page.locator('#description');
    this.quantityInput = page.locator('#quantity');
    // CSS class selector from the real submit button.
    this.submitButton = page.locator('.btn-primary').filter({ hasText: 'Cadastrar' });
    // CSS class selector from the real product table.
    this.productTable = page.locator('.table-striped');
  }

  async gotoCreate(): Promise<void> {
    await this.page.getByText('Cadastrar Produtos').first().click();
    await this.page.waitForURL('**/admin/cadastrarprodutos');
  }

  async gotoList(): Promise<void> {
    await this.page.getByText('Listar Produtos').first().click();
    await this.page.waitForURL('**/admin/listarprodutos');
  }

  async createProduct(product: ProductData): Promise<void> {
    await this.nameInput.fill(product.name);
    await this.priceInput.fill(String(product.price));
    await this.descriptionInput.fill(product.description);
    await this.quantityInput.fill(String(product.quantity));
    await this.submitButton.click();
    await this.page.waitForURL('**/admin/listarprodutos');
  }

  async searchProduct(productName: string): Promise<Locator> {
    await this.gotoList();
    return this.getProductRow(productName);
  }

  getProductRow(productName: string): Locator {
    // XPath selector against the real products table rows.
    return this.page.locator(`//tbody/tr[td[normalize-space()=${toXPathLiteral(productName)}]]`);
  }

  async deleteProduct(productName: string): Promise<void> {
    // XPath selector against the real Excluir button inside the product row.
    await this.page
      .locator(`//tbody/tr[td[normalize-space()=${toXPathLiteral(productName)}]]//button[contains(normalize-space(), "Excluir")]`)
      .click();
  }
}

function toXPathLiteral(value: string): string {
  if (!value.includes('"')) {
    return `"${value}"`;
  }

  if (!value.includes("'")) {
    return `'${value}'`;
  }

  return `concat(${value
    .split('"')
    .map((part) => `"${part}"`)
    .join(', \'"\', ')})`;
}
