export class AccessLog {
  constructor(
    public readonly id: string,
    public readonly fingerprintId: string,
    public readonly visitSessionId: string,
    public readonly organizationId: string | undefined,
    public readonly storeId: string | undefined,
    public readonly url: string,
    public readonly referrer: string | undefined,
    public readonly utmSource: string | undefined,
    public readonly utmMedium: string | undefined,
    public readonly utmCampaign: string | undefined,
    public readonly userAgent: string,
    public readonly browser: string | undefined,
    public readonly os: string | undefined,
    public readonly device: string | undefined,
    public readonly ipAddress: string | undefined,
    public readonly eventType: string,
    public readonly eventTarget: string | undefined,
    public readonly createdAt: Date = new Date(),
  ) {}

  static create(props: {
    fingerprintId: string;
    visitSessionId: string;
    organizationId?: string;
    storeId?: string;
    url: string;
    referrer?: string;
    utmSource?: string;
    utmMedium?: string;
    utmCampaign?: string;
    userAgent: string;
    browser?: string;
    os?: string;
    device?: string;
    ipAddress?: string;
    eventType?: string;
    eventTarget?: string;
  }): AccessLog {
    return new AccessLog(
      crypto.randomUUID(),
      props.fingerprintId,
      props.visitSessionId,
      props.organizationId,
      props.storeId,
      props.url,
      props.referrer,
      props.utmSource,
      props.utmMedium,
      props.utmCampaign,
      props.userAgent,
      props.browser,
      props.os,
      props.device,
      props.ipAddress,
      props.eventType || 'pageview',
      props.eventTarget,
    );
  }

  static reconstitute(props: {
    id: string;
    fingerprintId: string;
    visitSessionId: string;
    organizationId?: string | null;
    storeId?: string | null;
    url: string;
    referrer?: string | null;
    utmSource?: string | null;
    utmMedium?: string | null;
    utmCampaign?: string | null;
    userAgent: string;
    browser?: string | null;
    os?: string | null;
    device?: string | null;
    ipAddress?: string | null;
    eventType: string;
    eventTarget?: string | null;
    createdAt: Date;
  }): AccessLog {
    return new AccessLog(
      props.id,
      props.fingerprintId,
      props.visitSessionId,
      props.organizationId ?? undefined,
      props.storeId ?? undefined,
      props.url,
      props.referrer ?? undefined,
      props.utmSource ?? undefined,
      props.utmMedium ?? undefined,
      props.utmCampaign ?? undefined,
      props.userAgent,
      props.browser ?? undefined,
      props.os ?? undefined,
      props.device ?? undefined,
      props.ipAddress ?? undefined,
      props.eventType,
      props.eventTarget ?? undefined,
      props.createdAt,
    );
  }
}
