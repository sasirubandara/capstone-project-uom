import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../environments/environment';
import { RecordKind, SchoolRecord } from './records';

@Injectable({ providedIn: 'root' })
export class AppServiceService {
  readonly ROOT_URL = environment.production ? 'api' : 'test';

  constructor(private http: HttpClient) {}

  private endpoint(kind: RecordKind, action: string, suffix = '') {
    const label = kind === 'teacher' ? 'Teacher' : 'Student';
    return `/${this.ROOT_URL}/${action}${label}${suffix}`;
  }

  list(kind: RecordKind) {
    return this.http.get<SchoolRecord[]>(this.endpoint(kind, 'list', 's'));
  }

  get(kind: RecordKind, id: number) {
    return this.http.post<SchoolRecord[]>(this.endpoint(kind, 'get', 'Info'), { id });
  }

  save(kind: RecordKind, mode: 'add' | 'edit', record: SchoolRecord) {
    return this.http.post<{ status: string }>(this.endpoint(kind, mode), record);
  }

  delete(kind: RecordKind, id: number) {
    return this.http.post<{ status: string }>(this.endpoint(kind, 'delete'), { id });
  }
}
