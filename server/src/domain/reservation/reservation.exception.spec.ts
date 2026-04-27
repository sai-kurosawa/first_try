import {
  ReservationDomainException,
  SessionNotFoundException,
  SessionNotBookableException,
  SessionCapacityExceededException,
} from './reservation.exception';

describe('Reservation Exceptions', () => {
  describe('ReservationDomainException', () => {
    it('should create a reservation domain exception with message', () => {
      const exception = new ReservationDomainException('Test error message');

      expect(exception).toBeInstanceOf(Error);
      expect(exception).toBeInstanceOf(ReservationDomainException);
      expect(exception.message).toBe('Test error message');
      expect(exception.name).toBe('ReservationDomainException');
    });
  });

  describe('SessionNotFoundException', () => {
    it('should create a session not found exception with session ID', () => {
      const sessionId = 'session-123';
      const exception = new SessionNotFoundException(sessionId);

      expect(exception).toBeInstanceOf(Error);
      expect(exception).toBeInstanceOf(ReservationDomainException);
      expect(exception).toBeInstanceOf(SessionNotFoundException);
      expect(exception.message).toBe(`Session with ID ${sessionId} not found.`);
      expect(exception.name).toBe('SessionNotFoundException');
    });
  });

  describe('SessionNotBookableException', () => {
    it('should create a session not bookable exception with session ID', () => {
      const sessionId = 'session-456';
      const exception = new SessionNotBookableException(sessionId);

      expect(exception).toBeInstanceOf(Error);
      expect(exception).toBeInstanceOf(ReservationDomainException);
      expect(exception).toBeInstanceOf(SessionNotBookableException);
      expect(exception.message).toBe(
        `Session with ID ${sessionId} is not bookable (cancelled or started).`,
      );
      expect(exception.name).toBe('SessionNotBookableException');
    });
  });

  describe('SessionCapacityExceededException', () => {
    it('should create a session capacity exceeded exception with session ID', () => {
      const sessionId = 'session-789';
      const exception = new SessionCapacityExceededException(sessionId);

      expect(exception).toBeInstanceOf(Error);
      expect(exception).toBeInstanceOf(ReservationDomainException);
      expect(exception).toBeInstanceOf(SessionCapacityExceededException);
      expect(exception.message).toBe(`Session with ID ${sessionId} has exceeded its capacity.`);
      expect(exception.name).toBe('SessionCapacityExceededException');
    });
  });
});
