import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../environments/environment';

@Injectable({ providedIn: 'root' })
export class HelloService {
  private http = inject(HttpClient);

  getHello() {
    return this.http.get<{ message: string }>(`${environment.apiUrl}/api/hello`);
  }
}
