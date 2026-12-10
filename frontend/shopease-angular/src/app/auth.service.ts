import { Injectable, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { tap } from 'rxjs';

const API = 'https://shopease-api-gateway.onrender.com/api';

@Injectable({
  providedIn: 'root'
})
export class AuthService {

  token = signal<string | null>(localStorage.getItem('token'));

  user = signal<any>(
    JSON.parse(localStorage.getItem('user') || 'null')
  );

  constructor(private http: HttpClient) {}

  login(data: any) {
    return this.http.post<any>(API + '/users/login', data)
      .pipe(
        tap(r => this.save(r))
      );
  }

  register(data: any) {
    return this.http.post<any>(API + '/users/register', data);
  }

  save(r: any) {
    localStorage.setItem('token', r.token);
    localStorage.setItem('user', JSON.stringify(r.user));

    this.token.set(r.token);
    this.user.set(r.user);
  }

  logout() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');

    this.token.set(null);
    this.user.set(null);
  }
}
