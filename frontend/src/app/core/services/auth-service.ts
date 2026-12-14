import { HttpClient } from '@angular/common/http';
import { inject, Service } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Router } from '@angular/router';
import { jwtDecode } from 'jwt-decode';
import { BehaviorSubject, filter, fromEvent, tap } from 'rxjs';
import { env } from '../../../../environment/env';
import {
  IDecodedToken,
  ILoginData,
  ILoginRes,
  IProfileRes,
  IRegisterData,
  Role,
} from '../models/auth.model';
import { IRes } from '../models/response.model';

@Service()
export class AuthService {
  private _http = inject(HttpClient);
  private _router = inject(Router);
  private _apiURL = env.apiURL + 'auth';
  private _tokenKey = 'token';
  private _user = new BehaviorSubject<IDecodedToken | null>(null);

  getUserData() {
    return this._user.asObservable();
  }

  login(loginData: ILoginData) {
    return this._http.post<IRes<ILoginRes>>(`${this._apiURL}/login`, loginData).pipe(
      tap((res) => {
        localStorage.setItem(this._tokenKey, res.data.token);
        this._user.next(this._decode(res.data.token));
        if (res.data.role === 'Admin') {
          this._router.navigate(['/dashboard']);
        } else {
          const returnUrl = this._router.parseUrl(this._router.url).queryParamMap.get('returnUrl');
          this._router.navigateByUrl(returnUrl ?? '/');
        }
      }),
    );
  }

  register(registerData: IRegisterData) {
    return this._http.post<{ message: string }>(`${this._apiURL}/register`, registerData);
  }

  getProfile() {
    return this._http.get<IProfileRes>(`${this._apiURL}/my-profile`);
  }

  logout() {
    localStorage.removeItem(this._tokenKey);
    this._user.next(null);
  }

  getTokenAfterCheck() {
    return this._readUser() ? localStorage.getItem(this._tokenKey) : null;
  }

  checkIfLogedIn() {
    const user = this._readUser();
    if (!user) {
      localStorage.removeItem(this._tokenKey);
    }
    this._user.next(user);
  }

  checkIfLogedInWithRole(role: Role) {
    return this._readUser()?.role === role;
  }

  private _readUser() {
    const token = localStorage.getItem(this._tokenKey);
    return token ? this._decode(token) : null;
  }

  private _decode(token: string) {
    try {
      const decoded = jwtDecode<IDecodedToken>(token);
      return decoded.exp * 1000 > Date.now() ? decoded : null;
    } catch {
      return null;
    }
  }
}
