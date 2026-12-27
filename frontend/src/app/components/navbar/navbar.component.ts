import { Component, ChangeDetectionStrategy, inject } from '@angular/core';
import { DOCUMENT } from '@angular/common';

@Component({
  standalone: false,
  selector: 'app-navbar',
  templateUrl: './navbar.component.html',
  changeDetection: ChangeDetectionStrategy.Eager
})
export class NavbarComponent {
  private document = inject(DOCUMENT);

  skipToContent(event: Event) {
    event.preventDefault();
    this.document.getElementById('main-content')?.focus();
  }
}
