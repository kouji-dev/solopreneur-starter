import { Component, inject, signal, OnInit } from '@angular/core';
import { RouterLink } from '@angular/router';
import { HelloService } from '../hello.service';

@Component({
  selector: 'app-home',
  imports: [RouterLink],
  template: `
    <h1>solopreneur-starter</h1>
    <p data-testid="hello">{{ message() }}</p>
    <nav>
      <a routerLink="/sign-up">Sign up</a> |
      <a routerLink="/sign-in">Sign in</a> |
      <a routerLink="/protected">Protected</a>
    </nav>
  `,
})
export class Home implements OnInit {
  private hello = inject(HelloService);
  message = signal('loading…');

  ngOnInit(): void {
    this.hello.getHello().subscribe({
      next: (r) => this.message.set(r.message),
      error: () => this.message.set('API unreachable'),
    });
  }
}
