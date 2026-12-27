import { Component, ChangeDetectionStrategy } from '@angular/core';

@Component({
  standalone: false,
  selector: 'app-student-table',
  template: '<app-record-list kind="student"></app-record-list>',
  changeDetection: ChangeDetectionStrategy.Eager
})
export class StudentTableComponent {}
