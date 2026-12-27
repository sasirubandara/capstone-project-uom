import { RecordNoticeService } from './record-notice.service';

describe('RecordNoticeService', () => {
  it('consumes matching notices once', () => {
    const service = new RecordNoticeService();
    service.publish('student', 'created');
    expect(service.take('student')).toBe('created');
    expect(service.take('student')).toBeNull();
  });

  it('does not leak notices across record types', () => {
    const service = new RecordNoticeService();
    service.publish('teacher', 'updated');
    expect(service.take('student')).toBeNull();
    expect(service.take('teacher')).toBeNull();
  });
});
