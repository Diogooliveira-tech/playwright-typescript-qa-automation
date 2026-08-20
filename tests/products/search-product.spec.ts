import { expect, test } from '@playwright/test';
import { ProductPage } from '../../pages/ProductPage';
import { prepareAdminAndLogin } from '../../utils/auth';
import {
  createProductByApi,
  deleteProductByName,
  deleteUserById,
  type AdminSession,
} from '../../utils/serverest-api';
import { createProductData, type ProductData } from '../../utils/test-data';

test.describe('Produtos - consulta', () => {
  let adminSession: AdminSession | undefined;
  let product: ProductData | undefined;

  test.beforeEach(async ({ page, request }) => {
    adminSession = await prepareAdminAndLogin(page, request);
  });

  test.afterEach(async ({ request }) => {
    await deleteProductByName(request, adminSession?.token ?? '', product?.name);
    await deleteUserById(request, adminSession?.user.id);
  });

  test('CT002 - deve consultar produto cadastrado @smoke @regression @product @crud', async ({ page, request }) => {
    // Arrange
    const productPage = new ProductPage(page);
    product = createProductData('Produto CT002');
    if (!adminSession) {
      throw new Error('Sessao admin nao preparada.');
    }

    await createProductByApi(request, adminSession.token, product);

    // Act
    const productRow = await productPage.searchProduct(product.name);

    // Assert
    await expect(productPage.productTable).toBeVisible();
    await expect(productRow).toBeVisible();
    await expect(productRow.locator('td').nth(0)).toHaveText(product.name);
    await expect(productRow.locator('td').nth(1)).toHaveText(String(product.price));
    await expect(productRow.locator('td').nth(2)).toHaveText(product.description);
    await expect(productRow.locator('td').nth(3)).toHaveText(String(product.quantity));
  });
});
