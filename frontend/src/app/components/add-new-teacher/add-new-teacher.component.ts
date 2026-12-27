import { Component, ChangeDetectionStrategy } from '@angular/core';

@Component({
  standalone: false,
  selector: 'app-add-new-teacher',
  template: '<app-record-form kind="teacher" mode="add"></app-record-form>',
  changeDetection: ChangeDetectionStrategy.Eager
})
export class AddNewTeacherComponent {}
