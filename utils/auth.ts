import type { APIRequestContext, Page } from '@playwright/test';
import { LoginPage } from '../pages/LoginPage';
import {
  createAdminSession,
  getStaticAdminSessionFromEnv,
  loginUserByApi,
  type AdminSession,
} from './serverest-api';

export async function prepareAdminAndLogin(
  page: Page,
  request: APIRequestContext,
): Promise<AdminSession> {
  const staticAdmin = getStaticAdminSessionFromEnv();
  const adminSession = staticAdmin
    ? {
        ...staticAdmin,
        token: await loginUserByApi(request, staticAdmin.user.email, staticAdmin.user.password),
      }
    : await createAdminSession(request);
  const loginPage = new LoginPage(page);

  await loginPage.goto();
  await loginPage.login(adminSession.user.email, adminSession.user.password);

  return adminSession;
}
