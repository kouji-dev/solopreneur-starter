import { Component, inject, signal, OnInit } from '@angular/core';
import { HelloService } from './hello.service';

@Component({
  selector: 'app-root',
  imports: [],
  template: `
    <h1>solopreneur-starter</h1>
    <p data-testid="hello">{{ message() }}</p>
  `,
})
export class App implements OnInit {
  private hello = inject(HelloService);
  message = signal('loading…');

  ngOnInit(): void {
    this.hello.getHello().subscribe({
      next: (r) => this.message.set(r.message),
      error: () => this.message.set('API unreachable'),
    });
  }
}
