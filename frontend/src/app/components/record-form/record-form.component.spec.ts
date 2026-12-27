import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute, convertToParamMap, Router } from '@angular/router';
import { BehaviorSubject, of, Subject, throwError } from 'rxjs';
import { HttpErrorResponse } from '@angular/common/http';
import { AppModule } from '../../app.module';
import { AppServiceService } from '../../app-service.service';
import { RecordNoticeService } from '../../record-notice.service';
import { SchoolRecord } from '../../records';
import { RecordFormComponent } from './record-form.component';

describe('RecordFormComponent', () => {
  let fixture: ComponentFixture<RecordFormComponent>;
  let component: RecordFormComponent;
  const params = new BehaviorSubject(convertToParamMap({ id: '42' }));
  const record = { id: 42, name: 'Example', age: 20, hometown: 'Galle' };
  const service = { get: vi.fn(), save: vi.fn() };
  let router: Router;

  beforeEach(async () => {
    params.next(convertToParamMap({ id: '42' }));
    service.get.mockReset();
    service.save.mockReset();
    service.get.mockReturnValue(of([record]));
    service.save.mockReturnValue(of({ status: 'ok' }));
    await TestBed.configureTestingModule({
      imports: [AppModule],
      providers: [
        { provide: AppServiceService, useValue: service },
        { provide: ActivatedRoute, useValue: { queryParamMap: params } }
      ]
    }).compileComponents();
    router = TestBed.inject(Router);
    vi.spyOn(router, 'navigate').mockResolvedValue(true);
    fixture = TestBed.createComponent(RecordFormComponent);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('kind', 'student');
    fixture.componentRef.setInput('mode', 'edit');
  });

  it('loads an edit with its original identity and validates before saving', async () => {
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
    expect(component.draft).toEqual({ id: '42', name: 'Example', age: '20', hometown: 'Galle' });
    expect(fixture.nativeElement.querySelector('#student-id').readOnly).toBe(true);
    component.draft.age = '121';
    component.save();
    expect(service.save).not.toHaveBeenCalled();
    expect(component.fieldError('age')).toBeDefined();
    expect(fixture.nativeElement.querySelector('#student-age').getAttribute('aria-invalid')).toBe('true');
  });

  it('cancels stale record lookups when the route identity changes', () => {
    const first = new Subject<SchoolRecord[]>();
    service.get.mockReturnValueOnce(first).mockReturnValueOnce(of([{ ...record, id: 43, name: 'Next' }]));
    fixture.detectChanges();
    expect(component.loading).toBe(true);
    params.next(convertToParamMap({ id: '43' }));
    first.next([record]);
    expect(component.draft.id).toBe('43');
    expect(component.draft.name).toBe('Next');
    expect(component.loading).toBe(false);
  });

  it('allows retry after loading fails and handles a missing result', () => {
    service.get.mockReturnValueOnce(throwError(() => new HttpErrorResponse({ status: 503 }))).mockReturnValueOnce(of([]));
    fixture.detectChanges();
    expect(component.loadError).toContain('Something went wrong');
    component.load();
    expect(component.loadError).toContain('no longer exists');
    component.load();
    expect(component.loaded).toBe(true);
  });

  it('blocks duplicate saves, retains failed drafts, and publishes success once', () => {
    const response = new Subject<{ status: string }>();
    service.save.mockReturnValueOnce(response);
    fixture.detectChanges();
    component.draft.name = 'Updated';
    component.save();
    component.save();
    expect(service.save).toHaveBeenCalledTimes(1);
    expect(component.saving).toBe(true);
    response.error(new HttpErrorResponse({ status: 400 }));
    expect(component.error).toContain('server rejected');
    expect(component.draft.name).toBe('Updated');
    expect(router.navigate).not.toHaveBeenCalled();
    component.save();
    expect(service.save).toHaveBeenLastCalledWith('student', 'edit', { ...record, name: 'Updated' });
    expect(router.navigate).toHaveBeenCalledWith(['/student']);
    expect(TestBed.inject(RecordNoticeService).take('student')).toBe('updated');
  });

  it('creates a teacher without a lookup or a student-only field', () => {
    fixture.componentRef.setInput('kind', 'teacher');
    fixture.componentRef.setInput('mode', 'add');
    fixture.detectChanges();
    expect(service.get).not.toHaveBeenCalled();
    expect(component.loaded).toBe(true);
    component.draft = { id: ' 42 ', name: ' Example ', age: '20', hometown: 'Ignored' };
    component.save();
    expect(service.save).toHaveBeenCalledWith('teacher', 'add', { id: 42, name: 'Example', age: 20 });
    expect(router.navigate).toHaveBeenCalledWith(['/']);
    expect(TestBed.inject(RecordNoticeService).take('teacher')).toBe('created');
  });
});
