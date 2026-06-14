import { Component, inject, signal, OnInit } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { environment } from '../../environments/environment';
import { AuthService } from '../auth/auth.service';

type Message = { id: number; body: string; createdAt: string };

@Component({
  selector: 'app-protected',
  imports: [],
  template: `
    <h2>Protected</h2>
    <button data-testid="signout" (click)="signOut()">Sign out</button>
    <ul>
      @for (m of messages(); track m.id) {
        <li data-testid="message">{{ m.body }}</li>
      }
    </ul>
  `,
})
export class Protected implements OnInit {
  private http = inject(HttpClient);
  private auth = inject(AuthService);
  private router = inject(Router);
  messages = signal<Message[]>([]);

  ngOnInit(): void {
    this.http
      .get<Message[]>(`${environment.apiUrl}/api/messages`, { withCredentials: true })
      .subscribe({
        next: (rows) => this.messages.set(rows),
        error: () => this.messages.set([]),
      });
  }

  async signOut(): Promise<void> {
    await this.auth.signOut();
    await this.router.navigate(['/sign-in']);
  }
}
