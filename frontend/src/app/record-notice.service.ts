import { Injectable } from '@angular/core';
import { RecordKind } from './records';

@Injectable({ providedIn: 'root' })
export class RecordNoticeService {
  private notice: { kind: RecordKind; action: 'created' | 'updated' } | null = null;

  publish(kind: RecordKind, action: 'created' | 'updated') {
    this.notice = { kind, action };
  }

  take(kind: RecordKind) {
    const notice = this.notice;
    this.notice = null;
    return notice?.kind === kind ? notice.action : null;
  }
}
