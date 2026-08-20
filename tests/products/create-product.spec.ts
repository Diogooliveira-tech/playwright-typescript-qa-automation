import { expect, test } from '@playwright/test';
import { ProductPage } from '../../pages/ProductPage';
import { prepareAdminAndLogin } from '../../utils/auth';
import { deleteProductByName, deleteUserById, type AdminSession } from '../../utils/serverest-api';
import { createProductData, type ProductData } from '../../utils/test-data';

test.describe('Produtos - cadastro', () => {
  let adminSession: AdminSession | undefined;
  let product: ProductData | undefined;

  test.beforeEach(async ({ page, request }) => {
    adminSession = await prepareAdminAndLogin(page, request);
  });

  test.afterEach(async ({ request }) => {
    await deleteProductByName(request, adminSession?.token ?? '', product?.name);
    await deleteUserById(request, adminSession?.user.id);
  });

  test('CT001 - deve cadastrar produto com sucesso @smoke @regression @product @crud', async ({ page }) => {
    // Arrange
    const productPage = new ProductPage(page);
    product = createProductData('Produto CT001');
    await productPage.gotoCreate();

    // Act
    await productPage.createProduct(product);

    // Assert
    const productRow = productPage.getProductRow(product.name);
    await expect(page).toHaveURL(/\/admin\/listarprodutos$/);
    await expect(productPage.productTable).toBeVisible();
    await expect(productRow).toBeVisible();
    await expect(productRow).toContainText(product.name);
    await expect(productRow).toContainText(String(product.price));
    await expect(productRow).toContainText(product.description);
    await expect(productRow).toContainText(String(product.quantity));
  });
});
