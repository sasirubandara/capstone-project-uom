import { Component, ChangeDetectionStrategy } from '@angular/core';

@Component({
  standalone: false,
  selector: 'app-add-new-student',
  template: '<app-record-form kind="student" mode="add"></app-record-form>',
  changeDetection: ChangeDetectionStrategy.Eager
})
export class AddNewStudentComponent {}
