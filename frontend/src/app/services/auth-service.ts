import { HttpClient, HttpHeaders } from '@angular/common/http';
import { EventEmitter, Injectable, PLATFORM_ID, inject } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { Observable, of, map, catchError, tap } from 'rxjs';
import { AuthResponse } from '../models/AuthResponse';
import { CheckAuthResponse } from '../models/CheckAuthResponse';
import { Router } from '@angular/router';
import { env } from "@/environments/environment";

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly router = inject(Router);
  private readonly platformId = inject(PLATFORM_ID);
  
  public onLoginEvent = new EventEmitter<void>();

  public apiToken: string = '';
  private apiURL = env.apiURL;
  private loginHeaders : HttpHeaders = new HttpHeaders({
    'Accept': "application/json",
    'Content-Type': "application/json"
  })

  constructor() {
    if (isPlatformBrowser(this.platformId)) {
      const tmp = localStorage.getItem('api_token');
      if (tmp !== null) {
        this.apiToken = tmp;
        this.onLogin(this.apiToken);
      }
    }
  }

  private onLogin(apiToken: string, id?: string, name?: string, email?:string) {
    this.apiToken = apiToken;
    if (isPlatformBrowser(this.platformId)) {
      localStorage.setItem('api_token', apiToken);
      id && localStorage.setItem('user_id', id);
      name && localStorage.setItem('user_name', name)
      email && localStorage.setItem('user_email', email)
    }
    this.onLoginEvent.emit();
  }

  public signUp(username: string, email: string, password: string) {
    return this.http.post<AuthResponse>(
      `${this.apiURL}/register`,
      {
        username,
        email,
        password,
      }, {
        headers: this.loginHeaders
      }
    ).pipe(
      tap((data) => {
        this.onLogin(data.token, data.user_info.id.toString(), data.user_info.name, data.user_info.email);
      })
    );
  }

  public signIn(email: string, password: string) {
    return this.http.post<AuthResponse>(
      `${this.apiURL}/login`,
      {
        email,
        password,
      }, {
        headers: this.loginHeaders
      }
    ).pipe(
      tap((data) => {
        this.onLogin(data.token, data.user_info.id.toString(), data.user_info.name, data.user_info.email);
      })
    );
  }

  public isLoggedIn(): boolean {
    return this.apiToken !== '';
  }

  public logout() {
    if (isPlatformBrowser(this.platformId)) {
      localStorage.removeItem('api_token');
    }
    this.apiToken = '';
    this.onLoginEvent.emit();
    this.router.navigate(['/login']);
  }
}