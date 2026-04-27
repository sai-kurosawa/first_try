import { AccessLog } from './access-log.entity';

describe('AccessLog Entity', () => {
  describe('create', () => {
    it('should create an access log with all fields', () => {
      const props = {
        fingerprintId: 'fingerprint-123',
        visitSessionId: 'session-123',
        url: 'https://example.com',
        referrer: 'https://google.com',
        utmSource: 'google',
        utmMedium: 'cpc',
        utmCampaign: 'test',
        userAgent: 'Mozilla/5.0',
        browser: 'Chrome',
        os: 'Windows',
        device: 'desktop',
        ipAddress: '192.168.1.1',
        eventType: 'click',
        eventTarget: 'button',
      };

      const accessLog = AccessLog.create(props);

      expect(accessLog.id).toBeDefined();
      expect(accessLog.fingerprintId).toBe(props.fingerprintId);
      expect(accessLog.visitSessionId).toBe(props.visitSessionId);
      expect(accessLog.url).toBe(props.url);
      expect(accessLog.referrer).toBe(props.referrer);
      expect(accessLog.utmSource).toBe(props.utmSource);
      expect(accessLog.utmMedium).toBe(props.utmMedium);
      expect(accessLog.utmCampaign).toBe(props.utmCampaign);
      expect(accessLog.userAgent).toBe(props.userAgent);
      expect(accessLog.browser).toBe(props.browser);
      expect(accessLog.os).toBe(props.os);
      expect(accessLog.device).toBe(props.device);
      expect(accessLog.ipAddress).toBe(props.ipAddress);
      expect(accessLog.eventType).toBe(props.eventType);
      expect(accessLog.eventTarget).toBe(props.eventTarget);
      expect(accessLog.createdAt).toBeInstanceOf(Date);
    });

    it('should create an access log with default eventType', () => {
      const props = {
        fingerprintId: 'fingerprint-123',
        visitSessionId: 'session-123',
        url: 'https://example.com',
        userAgent: 'Mozilla/5.0',
      };

      const accessLog = AccessLog.create(props);

      expect(accessLog.eventType).toBe('pageview');
    });

    it('should create an access log with optional fields as undefined', () => {
      const props = {
        fingerprintId: 'fingerprint-123',
        visitSessionId: 'session-123',
        url: 'https://example.com',
        userAgent: 'Mozilla/5.0',
      };

      const accessLog = AccessLog.create(props);

      expect(accessLog.referrer).toBeUndefined();
      expect(accessLog.utmSource).toBeUndefined();
      expect(accessLog.utmMedium).toBeUndefined();
      expect(accessLog.utmCampaign).toBeUndefined();
      expect(accessLog.browser).toBeUndefined();
      expect(accessLog.os).toBeUndefined();
      expect(accessLog.device).toBeUndefined();
      expect(accessLog.ipAddress).toBeUndefined();
      expect(accessLog.eventTarget).toBeUndefined();
    });
  });

  describe('reconstitute', () => {
    it('should reconstitute an access log from persistence data', () => {
      const props = {
        id: 'log-123',
        fingerprintId: 'fingerprint-123',
        visitSessionId: 'session-123',
        url: 'https://example.com',
        referrer: 'https://google.com',
        utmSource: 'google',
        utmMedium: 'cpc',
        utmCampaign: 'test',
        userAgent: 'Mozilla/5.0',
        browser: 'Chrome',
        os: 'Windows',
        device: 'desktop',
        ipAddress: '192.168.1.1',
        eventType: 'click',
        eventTarget: 'button',
        createdAt: new Date(),
      };

      const accessLog = AccessLog.reconstitute(props);

      expect(accessLog.id).toBe(props.id);
      expect(accessLog.fingerprintId).toBe(props.fingerprintId);
      expect(accessLog.visitSessionId).toBe(props.visitSessionId);
      expect(accessLog.url).toBe(props.url);
      expect(accessLog.referrer).toBe(props.referrer);
      expect(accessLog.utmSource).toBe(props.utmSource);
      expect(accessLog.utmMedium).toBe(props.utmMedium);
      expect(accessLog.utmCampaign).toBe(props.utmCampaign);
      expect(accessLog.userAgent).toBe(props.userAgent);
      expect(accessLog.browser).toBe(props.browser);
      expect(accessLog.os).toBe(props.os);
      expect(accessLog.device).toBe(props.device);
      expect(accessLog.ipAddress).toBe(props.ipAddress);
      expect(accessLog.eventType).toBe(props.eventType);
      expect(accessLog.eventTarget).toBe(props.eventTarget);
      expect(accessLog.createdAt).toEqual(props.createdAt);
    });

    it('should reconstitute an access log with null optional fields', () => {
      const props = {
        id: 'log-123',
        fingerprintId: 'fingerprint-123',
        visitSessionId: 'session-123',
        url: 'https://example.com',
        referrer: null,
        utmSource: null,
        utmMedium: null,
        utmCampaign: null,
        userAgent: 'Mozilla/5.0',
        browser: null,
        os: null,
        device: null,
        ipAddress: null,
        eventType: 'pageview',
        eventTarget: null,
        createdAt: new Date(),
      };

      const accessLog = AccessLog.reconstitute(props);

      expect(accessLog.referrer).toBeUndefined();
      expect(accessLog.utmSource).toBeUndefined();
      expect(accessLog.utmMedium).toBeUndefined();
      expect(accessLog.utmCampaign).toBeUndefined();
      expect(accessLog.browser).toBeUndefined();
      expect(accessLog.os).toBeUndefined();
      expect(accessLog.device).toBeUndefined();
      expect(accessLog.ipAddress).toBeUndefined();
      expect(accessLog.eventTarget).toBeUndefined();
    });
  });
});
