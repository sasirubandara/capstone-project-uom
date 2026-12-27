import { ChangeDetectionStrategy, ChangeDetectorRef, Component, DestroyRef, ElementRef, Input, OnInit, ViewChild } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Router } from '@angular/router';
import { AppServiceService } from '../../app-service.service';
import { RecordNoticeService } from '../../record-notice.service';
import { apiErrorMessage, RecordKind, SchoolRecord } from '../../records';

@Component({
  standalone: false,
  selector: 'app-record-list',
  templateUrl: './record-list.component.html',
  changeDetection: ChangeDetectionStrategy.Eager
})
export class RecordListComponent implements OnInit {
  @Input({ required: true }) kind: RecordKind;
  @ViewChild('deleteDialog', { static: true }) deleteDialog: ElementRef<HTMLDialogElement>;
  @ViewChild('searchInput', { static: true }) searchInput: ElementRef<HTMLInputElement>;

  readonly currentYear = new Date().getFullYear();
  records: SchoolRecord[] = [];
  query = '';
  loading = false;
  loadError = '';
  error = '';
  notice = '';
  pendingDelete: SchoolRecord | null = null;
  deleting = false;

  constructor(private service: AppServiceService, private router: Router, private destroyRef: DestroyRef, private notices: RecordNoticeService, private cdr: ChangeDetectorRef) {}

  get title() { return this.kind === 'teacher' ? 'Teachers' : 'Students'; }
  get label() { return this.kind === 'teacher' ? 'Teacher' : 'Student'; }
  get filteredRecords() {
    const query = this.query.trim().toLocaleLowerCase();
    return this.records.filter(record => (record.name ?? '').toLocaleLowerCase().includes(query));
  }

  ngOnInit() {
    const notice = this.notices.take(this.kind);
    if (notice === 'created' || notice === 'updated') this.notice = `${this.label} ${notice} successfully.`;
    this.load();
  }

  load() {
    if (this.loading || this.deleting) return;
    this.loading = true;
    this.loadError = '';
    this.service.list(this.kind).pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: records => { this.records = records; this.loading = false; },
      error: error => { this.loadError = apiErrorMessage(error); this.loading = false; }
    });
  }

  add() { this.router.navigate(['/add' + this.label]); }
  edit(record: SchoolRecord) { this.router.navigate(['/edit' + this.label], { queryParams: { id: record.id } }); }

  askDelete(record: SchoolRecord) {
    if (this.deleting || this.loading) return;
    this.error = '';
    this.notice = '';
    this.pendingDelete = record;
    this.cdr.detectChanges();
    this.deleteDialog.nativeElement.showModal();
  }

  cancelDelete() {
    this.deleteDialog.nativeElement.close();
    this.pendingDelete = null;
  }

  confirmDelete() {
    const record = this.pendingDelete;
    if (!record || this.deleting) return;
    this.deleting = true;
    this.cancelDelete();
    this.service.delete(this.kind, record.id).pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: () => {
        this.records = this.records.filter(item => item.id !== record.id);
        this.deleting = false;
        this.notice = `${this.label} deleted successfully.`;
        this.searchInput.nativeElement.focus();
      },
      error: error => {
        this.error = apiErrorMessage(error);
        this.deleting = false;
        this.searchInput.nativeElement.focus();
      }
    });
  }
}
