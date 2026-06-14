import { Routes } from '@angular/router';
import { Home } from './pages/home';
import { SignUp } from './pages/sign-up';
import { SignIn } from './pages/sign-in';
import { Protected } from './pages/protected';
import { authGuard } from './auth/auth.guard';

export const routes: Routes = [
  { path: '', component: Home },
  { path: 'sign-up', component: SignUp },
  { path: 'sign-in', component: SignIn },
  { path: 'protected', component: Protected, canActivate: [authGuard] },
];
