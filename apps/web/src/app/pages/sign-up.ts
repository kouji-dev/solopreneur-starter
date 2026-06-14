import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../auth/auth.service';

@Component({
  selector: 'app-sign-up',
  imports: [FormsModule],
  template: `
    <h2>Sign up</h2>
    <form (ngSubmit)="submit()">
      <input data-testid="name" name="name" [(ngModel)]="name" placeholder="Name" />
      <input data-testid="email" name="email" [(ngModel)]="email" placeholder="Email" />
      <input data-testid="password" name="password" type="password" [(ngModel)]="password" placeholder="Password" />
      <button data-testid="submit" type="submit">Create account</button>
    </form>
    @if (error()) {
      <p data-testid="error">{{ error() }}</p>
    }
  `,
})
export class SignUp {
  private auth = inject(AuthService);
  private router = inject(Router);
  name = '';
  email = '';
  password = '';
  error = signal('');

  async submit(): Promise<void> {
    try {
      await this.auth.signUp(this.name, this.email, this.password);
      await this.router.navigate(['/protected']);
    } catch (e) {
      this.error.set((e as Error).message);
    }
  }
}
