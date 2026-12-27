import { Component, ChangeDetectionStrategy } from '@angular/core';

@Component({
  standalone: false,
  selector: 'app-edit-student',
  template: '<app-record-form kind="student" mode="edit"></app-record-form>',
  changeDetection: ChangeDetectionStrategy.Eager
})
export class EditStudentComponent {}
