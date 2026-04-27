export class ReservationDomainException extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'ReservationDomainException';
  }
}

export class SessionNotFoundException extends ReservationDomainException {
  constructor(sessionId: string) {
    super(`Session with ID ${sessionId} not found.`);
    this.name = 'SessionNotFoundException';
  }
}

export class SessionNotBookableException extends ReservationDomainException {
  constructor(sessionId: string) {
    super(`Session with ID ${sessionId} is not bookable (cancelled or started).`);
    this.name = 'SessionNotBookableException';
  }
}

export class SessionCapacityExceededException extends ReservationDomainException {
  constructor(sessionId: string) {
    super(`Session with ID ${sessionId} has exceeded its capacity.`);
    this.name = 'SessionCapacityExceededException';
  }
}
