import type { APIRequestContext } from '@playwright/test';
import { createAdminUserData, type AdminUserData, type ProductData } from './test-data';

interface CreateUserResponse {
  message: string;
  _id: string;
}

interface LoginResponse {
  message: string;
  authorization: string;
}

interface ProductResponse {
  _id: string;
  nome: string;
  preco: number;
  descricao: string;
  quantidade: number;
}

interface ProductsResponse {
  quantidade: number;
  produtos: ProductResponse[];
}

export interface AdminSession {
  user: AdminUserData;
  token: string;
}

const apiBaseURL = process.env.API_BASE_URL ?? 'https://serverest.dev';

export async function createAdminSession(request: APIRequestContext): Promise<AdminSession> {
  const user = createAdminUserData();

  const createResponse = await request.post(`${apiBaseURL}/usuarios`, {
    data: {
      nome: user.name,
      email: user.email,
      password: user.password,
      administrador: 'true',
    },
  });

  if (!createResponse.ok()) {
    throw new Error(`Falha ao criar usuario admin: ${createResponse.status()} ${await createResponse.text()}`);
  }

  const createdUser = (await createResponse.json()) as CreateUserResponse;
  user.id = createdUser._id;

  const token = await loginUserByApi(request, user.email, user.password);

  return {
    user,
    token,
  };
}

export async function loginUserByApi(
  request: APIRequestContext,
  email: string,
  password: string,
): Promise<string> {
  const loginResponse = await request.post(`${apiBaseURL}/login`, {
    data: {
      email,
      password,
    },
  });

  if (!loginResponse.ok()) {
    throw new Error(`Falha ao autenticar usuario admin: ${loginResponse.status()} ${await loginResponse.text()}`);
  }

  const login = (await loginResponse.json()) as LoginResponse;
  return login.authorization;
}

export function getStaticAdminSessionFromEnv(): AdminSession | undefined {
  if (process.env.USE_STATIC_USER !== 'true') {
    return undefined;
  }

  if (!process.env.USERNAME || !process.env.PASSWORD) {
    throw new Error('USERNAME e PASSWORD devem estar preenchidos quando USE_STATIC_USER=true.');
  }

  return {
    user: {
      name: 'Admin configurado via .env',
      email: process.env.USERNAME,
      password: process.env.PASSWORD,
    },
    token: '',
  };
}

export async function createProductByApi(
  request: APIRequestContext,
  token: string,
  product: ProductData,
): Promise<string> {
  const response = await request.post(`${apiBaseURL}/produtos`, {
    headers: {
      Authorization: token,
    },
    data: {
      nome: product.name,
      preco: product.price,
      descricao: product.description,
      quantidade: product.quantity,
    },
  });

  if (!response.ok()) {
    throw new Error(`Falha ao criar produto por API: ${response.status()} ${await response.text()}`);
  }

  const body = (await response.json()) as CreateUserResponse;
  return body._id;
}

export async function findProductByName(
  request: APIRequestContext,
  productName: string,
): Promise<ProductResponse | undefined> {
  const response = await request.get(`${apiBaseURL}/produtos`, {
    params: {
      nome: productName,
    },
  });

  if (!response.ok()) {
    throw new Error(`Falha ao consultar produto por API: ${response.status()} ${await response.text()}`);
  }

  const body = (await response.json()) as ProductsResponse;
  return body.produtos.find((product) => product.nome === productName);
}

export async function deleteProductByName(
  request: APIRequestContext,
  token: string,
  productName?: string,
): Promise<void> {
  if (!productName) {
    return;
  }

  const product = await findProductByName(request, productName);

  if (!product) {
    return;
  }

  const response = await request.delete(`${apiBaseURL}/produtos/${product._id}`, {
    headers: {
      Authorization: token,
    },
  });

  if (!response.ok()) {
    throw new Error(`Falha ao remover produto por API: ${response.status()} ${await response.text()}`);
  }
}

export async function deleteUserById(request: APIRequestContext, userId?: string): Promise<void> {
  if (!userId) {
    return;
  }

  await request.delete(`${apiBaseURL}/usuarios/${userId}`);
}
