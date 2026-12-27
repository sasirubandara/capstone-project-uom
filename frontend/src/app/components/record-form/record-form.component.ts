import { ChangeDetectionStrategy, ChangeDetectorRef, Component, DestroyRef, ElementRef, Input, OnInit, ViewChild } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router } from '@angular/router';
import { Subscription } from 'rxjs';
import { AppServiceService } from '../../app-service.service';
import { RecordNoticeService } from '../../record-notice.service';
import { apiErrorMessage, RecordDraft, RecordField, RecordKind, recordId, toRecord, validateDraft } from '../../records';

@Component({
  standalone: false,
  selector: 'app-record-form',
  templateUrl: './record-form.component.html',
  changeDetection: ChangeDetectionStrategy.Eager
})
export class RecordFormComponent implements OnInit {
  @Input({ required: true }) kind: RecordKind;
  @Input({ required: true }) mode: 'add' | 'edit';
  @ViewChild('recordForm') recordForm?: ElementRef<HTMLFormElement>;

  draft: RecordDraft = { id: '', name: '', age: '', hometown: '' };
  loading = false;
  saving = false;
  submitted = false;
  loaded = false;
  loadError = '';
  error = '';
  id: number | null = null;
  private loadRequest?: Subscription;
  private saveRequest?: Subscription;

  constructor(private service: AppServiceService, private route: ActivatedRoute, private router: Router,
    private destroyRef: DestroyRef, private cdr: ChangeDetectorRef, private notices: RecordNoticeService) {}

  get label() { return this.kind === 'teacher' ? 'Teacher' : 'Student'; }
  get title() { return this.mode === 'add' ? 'Add New ' + this.label : 'Edit ' + this.label + ' Details'; }
  get listPath() { return this.kind === 'teacher' ? '/' : '/student'; }

  ngOnInit() {
    if (this.mode === 'add') {
      this.loaded = true;
      return;
    }
    this.route.queryParamMap.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(params => {
      this.id = recordId(params.get('id'));
      this.saveRequest?.unsubscribe();
      this.saving = false;
      this.load();
    });
  }

  load() {
    this.loadRequest?.unsubscribe();
    this.loaded = false;
    this.loading = false;
    this.loadError = '';
    this.error = '';
    this.submitted = false;
    if (this.id === null) {
      this.loadError = 'No valid record was selected. Return to the directory and choose a record.';
      return;
    }
    this.loading = true;
    this.loadRequest = this.service.get(this.kind, this.id).pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: records => {
        const record = records[0];
        if (!record) {
          this.loadError = 'This record no longer exists.';
        } else {
          this.draft = { id: String(record.id), name: record.name ?? '', age: String(record.age ?? ''), hometown: record.hometown ?? '' };
          this.loaded = true;
        }
        this.loading = false;
      },
      error: error => { this.loadError = apiErrorMessage(error); this.loading = false; }
    });
  }

  fieldError(field: RecordField) {
    return this.submitted ? validateDraft(this.draft, this.kind)[field] : undefined;
  }

  save() {
    if (this.saving || !this.loaded) return;
    this.submitted = true;
    this.error = '';
    if (Object.keys(validateDraft(this.draft, this.kind)).length) {
      this.cdr.detectChanges();
      this.recordForm?.nativeElement.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus();
      return;
    }
    this.saving = true;
    this.saveRequest = this.service.save(this.kind, this.mode, toRecord(this.draft, this.kind))
      .pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
        next: () => {
          this.saving = false;
          this.notices.publish(this.kind, this.mode === 'add' ? 'created' : 'updated');
          this.router.navigate([this.listPath]);
        },
        error: error => { this.error = apiErrorMessage(error); this.saving = false; }
      });
  }
}
