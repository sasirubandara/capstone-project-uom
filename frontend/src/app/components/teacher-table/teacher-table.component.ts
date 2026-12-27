import { Component, ChangeDetectionStrategy } from '@angular/core';

@Component({
  standalone: false,
  selector: 'app-teacher-table',
  template: '<app-record-list kind="teacher"></app-record-list>',
  changeDetection: ChangeDetectionStrategy.Eager
})
export class TeacherTableComponent {}
