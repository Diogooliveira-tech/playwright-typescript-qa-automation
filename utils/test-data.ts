export interface ProductData {
  name: string;
  price: number;
  description: string;
  quantity: number;
}

export interface AdminUserData {
  id?: string;
  name: string;
  email: string;
  password: string;
}

export function createProductData(prefix = 'Produto Automacao'): ProductData {
  const uniqueId = randomUUID().slice(0, 8);

  return {
    name: `${prefix} ${uniqueId}`,
    price: 1990,
    description: `Produto criado por teste Playwright ${uniqueId}`,
    quantity: 7,
  };
}

export function createAdminUserData(): AdminUserData {
  const uniqueId = randomUUID();

  return {
    name: `QA Admin ${uniqueId.slice(0, 8)}`,
    email: `qa.admin.${uniqueId}@example.com`,
    password: 'senha123',
  };
}
import { randomUUID } from 'node:crypto';
