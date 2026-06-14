import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { authClient } from './auth-client';

export const authGuard: CanActivateFn = async () => {
  const router = inject(Router);
  const { data } = await authClient.getSession();
  return data?.session ? true : router.createUrlTree(['/sign-in']);
};
