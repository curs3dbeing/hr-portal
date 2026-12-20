import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, map } from 'rxjs';
import { API_BASE_URL } from '../config/api-base-url';
import {
  CreateEmployeeRequestDto,
  EmployeeDto,
  EmployeesQueryDto,
  UpdateEmployeePhoneRequestDto,
  UpdateEmployeeRequestDto,
} from '../models/employee-dto';
import { Employee } from '../models/employee';
import { escapeRegExp } from '../../shared/utils/escape-reg-exp';

@Injectable({ providedIn: 'root' })
export class Employees {
  private readonly http = inject(HttpClient);
  private readonly apiBaseUrl = inject(API_BASE_URL);

  employeesUrl(): string {
    return `${this.apiBaseUrl}/employees`;
  }

  buildQueryParams(query: EmployeesQueryDto): HttpParams {
    let params = new HttpParams()
      .set('_start', String(query.offset))
      .set('_limit', String(query.limit));

    if (query.sortField && query.sortOrder) {
      params = params.set('_sort', query.sortField).set('_order', query.sortOrder);
    }

    const name = query.searchName.trim();
    if (name) {
      params = params.set('fullName_like', escapeRegExp(name));
    }

    const position = query.searchPosition.trim();
    if (position) {
      params = params.set('position_like', escapeRegExp(position));
    }

    if (query.status !== 'all') {
      params = params.set('status', query.status);
    }

    if (query.excludeEmployeeId !== undefined) {
      params = params.set('employeeId_ne', String(query.excludeEmployeeId));
    }

    return params;
  }

  create(dto: CreateEmployeeRequestDto): Observable<Employee> {
    return this.http
      .post<EmployeeDto>(`${this.apiBaseUrl}/employees`, dto)
      .pipe(map(toEmployee));
  }

  update(id: number, dto: UpdateEmployeeRequestDto): Observable<Employee> {
    return this.http
      .put<EmployeeDto>(`${this.apiBaseUrl}/employees/${id}`, dto)
      .pipe(map(toEmployee));
  }

  updatePhone(id: number, dto: UpdateEmployeePhoneRequestDto): Observable<Employee> {
    return this.http
      .patch<EmployeeDto>(`${this.apiBaseUrl}/employees/${id}`, dto)
      .pipe(map(toEmployee));
  }

  delete(id: number): Observable<void> {
    return this.http
      .delete<Record<string, never>>(`${this.apiBaseUrl}/employees/${id}`)
      .pipe(map(() => undefined));
  }
}

function toEmployee(dto: EmployeeDto): Employee {
  return {
    id: dto.id,
    employeeId: dto.employeeId,
    fullName: dto.fullName,
    phone: dto.phone,
    position: dto.position,
    status: dto.status,
    salary: dto.salary,
  };
}
