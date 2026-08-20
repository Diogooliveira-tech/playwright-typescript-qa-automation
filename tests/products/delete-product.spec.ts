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

test.describe('Produtos - exclusao', () => {
  let adminSession: AdminSession | undefined;
  let product: ProductData | undefined;

  test.beforeEach(async ({ page, request }) => {
    adminSession = await prepareAdminAndLogin(page, request);
  });

  test.afterEach(async ({ request }) => {
    await deleteProductByName(request, adminSession?.token ?? '', product?.name);
    await deleteUserById(request, adminSession?.user.id);
  });

  test('CT003 - deve excluir produto cadastrado @smoke @regression @product @crud', async ({ page, request }) => {
    // Arrange
    const productPage = new ProductPage(page);
    product = createProductData('Produto CT003');
    if (!adminSession) {
      throw new Error('Sessao admin nao preparada.');
    }

    await createProductByApi(request, adminSession.token, product);
    const productRow = await productPage.searchProduct(product.name);
    await expect(productRow).toBeVisible();

    // Act
    await productPage.deleteProduct(product.name);

    // Assert
    await expect(productPage.getProductRow(product.name)).toHaveCount(0);
  });

  test('CT004 - deve confirmar que produto excluido nao aparece na consulta @regression @product @crud', async ({
    page,
    request,
  }) => {
    // Arrange
    const productPage = new ProductPage(page);
    product = createProductData('Produto CT004');
    if (!adminSession) {
      throw new Error('Sessao admin nao preparada.');
    }

    await createProductByApi(request, adminSession.token, product);
    await deleteProductByName(request, adminSession.token, product.name);

    // Act
    const productRow = await productPage.searchProduct(product.name);

    // Assert
    await expect(productPage.productTable).toBeVisible();
    await expect(productRow).toHaveCount(0);
    await expect(page.getByText(product.name)).toHaveCount(0);
  });
});
