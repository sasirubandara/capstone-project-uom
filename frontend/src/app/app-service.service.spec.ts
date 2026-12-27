import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { AppServiceService } from './app-service.service';
import { RecordKind } from './records';

describe('AppServiceService', () => {
  let service: AppServiceService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] });
    service = TestBed.inject(AppServiceService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('should be created', () => expect(service).toBeTruthy());

  for (const kind of ['teacher', 'student'] as RecordKind[]) {
    const label = kind === 'teacher' ? 'Teacher' : 'Student';
    const record = { id: 42, name: 'Example', age: 25, ...(kind === 'student' ? { hometown: 'Galle' } : {}) };

    it('uses the correct ' + kind + ' read routes and response shapes', () => {
      service.list(kind).subscribe(rows => expect(rows).toEqual([record]));
      http.expectOne({ url: '/api/list' + label + 's', method: 'GET' }).flush([record]);
      service.get(kind, record.id).subscribe(rows => expect(rows).toEqual([record]));
      const request = http.expectOne({ url: '/api/get' + label + 'Info', method: 'POST' });
      expect(request.request.body).toEqual({ id: 42 });
      request.flush([record]);
    });

    it('uses the correct ' + kind + ' mutation routes and payloads', () => {
      for (const mode of ['add', 'edit'] as const) {
        service.save(kind, mode, record).subscribe(response => expect(response.status).toBe('ok'));
        const request = http.expectOne({ url: '/api/' + mode + label, method: 'POST' });
        expect(request.request.body).toEqual(record);
        request.flush({ status: 'ok' });
      }
      service.delete(kind, record.id).subscribe(response => expect(response.status).toBe('ok'));
      const request = http.expectOne({ url: '/api/delete' + label, method: 'POST' });
      expect(request.request.body).toEqual({ id: 42 });
      request.flush({ status: 'ok' });
    });
  }
});
