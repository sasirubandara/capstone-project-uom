import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { of, Subject, throwError } from 'rxjs';
import { HttpErrorResponse } from '@angular/common/http';
import { AppModule } from '../../app.module';
import { AppServiceService } from '../../app-service.service';
import { RecordNoticeService } from '../../record-notice.service';
import { RecordListComponent } from './record-list.component';

describe('RecordListComponent', () => {
  let fixture: ComponentFixture<RecordListComponent>;
  let component: RecordListComponent;
  const rows = [{ id: 1, name: 'Example', age: 20 }, { id: 2, name: 'Another', age: 25 }];
  const service = { list: vi.fn(), delete: vi.fn() };

  beforeEach(async () => {
    service.list.mockReset();
    service.delete.mockReset();
    service.list.mockReturnValue(of(rows));
    await TestBed.configureTestingModule({
      imports: [AppModule],
      providers: [{ provide: AppServiceService, useValue: service }]
    }).compileComponents();
    fixture = TestBed.createComponent(RecordListComponent);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('kind', 'teacher');
  });

  it('renders records, filters without mutation and navigates to the selected ID', () => {
    const router = TestBed.inject(Router);
    vi.spyOn(router, 'navigate').mockResolvedValue(true);
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelectorAll('tbody tr')).toHaveLength(2);
    component.query = '  EXAMPLE ';
    fixture.detectChanges();
    expect(component.filteredRecords).toEqual([rows[0]]);
    expect(fixture.nativeElement.querySelectorAll('tbody tr')).toHaveLength(1);
    expect(component.records).toEqual(rows);
    component.edit(rows[0]);
    expect(router.navigate).toHaveBeenCalledWith(['/editTeacher'], { queryParams: { id: 1 } });
    component.add();
    expect(router.navigate).toHaveBeenCalledWith(['/addTeacher']);
  });

  it('renders a retryable load failure and prevents overlapping requests', () => {
    const response = new Subject<typeof rows>();
    service.list.mockReturnValueOnce(response);
    fixture.detectChanges();
    component.load();
    expect(service.list).toHaveBeenCalledTimes(1);
    response.error(new HttpErrorResponse({ status: 0 }));
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('[role="alert"]').textContent).toContain('Unable to connect');
    component.load();
    expect(component.records).toEqual(rows);
    expect(component.loadError).toBe('');
  });

  it('consumes notices and preserves rows when a deletion fails', () => {
    TestBed.inject(RecordNoticeService).publish('teacher', 'created');
    fixture.detectChanges();
    expect(component.notice).toContain('created successfully');
    // DOM dialog implementation is tested in Chromium; mock only close here.
    component.deleteDialog.nativeElement.close = vi.fn();
    service.delete.mockReturnValueOnce(throwError(() => new HttpErrorResponse({ status: 404 })));
    component.pendingDelete = rows[0];
    component.confirmDelete();
    expect(component.records).toEqual(rows);
    expect(component.error).toContain('no longer exists');
    service.delete.mockReturnValueOnce(of({ status: 'ok' }));
    component.pendingDelete = rows[0];
    component.confirmDelete();
    expect(component.records).toEqual([rows[1]]);
    expect(component.notice).toContain('deleted successfully');
  });
});
