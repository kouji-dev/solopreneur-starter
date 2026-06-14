import { Injectable, signal } from '@angular/core';
import { authClient } from './auth-client';

type SessionUser = { id: string; email: string; name: string };

@Injectable({ providedIn: 'root' })
export class AuthService {
  readonly user = signal<SessionUser | null>(null);

  async signUp(name: string, email: string, password: string): Promise<void> {
    const { error } = await authClient.signUp.email({ name, email, password });
    if (error) throw new Error(error.message ?? 'Sign up failed');
    await this.refresh();
  }

  async signIn(email: string, password: string): Promise<void> {
    const { error } = await authClient.signIn.email({ email, password });
    if (error) throw new Error(error.message ?? 'Sign in failed');
    await this.refresh();
  }

  async signOut(): Promise<void> {
    await authClient.signOut();
    this.user.set(null);
  }

  async refresh(): Promise<void> {
    const { data } = await authClient.getSession();
    this.user.set((data?.user as SessionUser) ?? null);
  }
}
