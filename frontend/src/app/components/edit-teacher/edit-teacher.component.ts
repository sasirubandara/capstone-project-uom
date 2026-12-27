import { Component, ChangeDetectionStrategy } from '@angular/core';

@Component({
  standalone: false,
  selector: 'app-edit-teacher',
  template: '<app-record-form kind="teacher" mode="edit"></app-record-form>',
  changeDetection: ChangeDetectionStrategy.Eager
})
export class EditTeacherComponent {}
