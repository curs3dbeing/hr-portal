import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, map } from 'rxjs';
import { escapeRegExp } from '../../shared/utils/escape-reg-exp';
import { API_BASE_URL } from '../config/api-base-url';
import { AuthUser } from '../models/auth';
import { RegisterUserRequestDto, LoginRequestDto, LoginResponseDto, UserRecordDto } from '../models/auth-dto';

@Injectable({ providedIn: 'root' })
export class Auth {
  private readonly http = inject(HttpClient);
  private readonly apiBaseUrl = inject(API_BASE_URL);

  register(dto: RegisterUserRequestDto): Observable<AuthUser> {
    return this.http
      .post<UserRecordDto>(`${this.apiBaseUrl}/users`, dto)
      .pipe(map(toAuthUser));
  }

  login(dto: LoginRequestDto): Observable<LoginResponseDto> {
    return this.http.post<LoginResponseDto>(`${this.apiBaseUrl}/auth/login`, dto);
  }

  isUsernameTaken(username: string): Observable<boolean> {
    const params = new HttpParams().set('username_like', `^${escapeRegExp(username)}$`);

    return this.http
      .get<UserRecordDto[]>(`${this.apiBaseUrl}/users`, { params })
      .pipe(map((users) => users.length > 0));
  }
}

function toAuthUser({ id, username, role, employeeId }: UserRecordDto): AuthUser {
  return { id, username, role, employeeId };
}
