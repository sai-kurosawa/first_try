'use client';

import Script from 'next/script';
import { useEffect, useRef } from 'react';
import { usePathname, useSearchParams, useParams } from 'next/navigation';
import { PublicStore } from '@/lib/public-store-types';
import { getStoredUtmParams } from '@/hooks/useUtmParams';
import { generalControllerCreateAccessLog } from '@/api/generated/general/general';
import { DangerousScript } from './DangerousScript';

interface StoreTrackingProps {
  store: PublicStore | null;
}

declare global {
  interface Window {
    gtag?: (...args: any[]) => void;
    dataLayer?: any[];
    fbq?: (...args: any[]) => void;
    _fbq?: any;
  }
}

/**
 * ブラウザ・OS・デバイス情報を解析
 */
function parseUserAgent(userAgent: string) {
  let browser = 'Unknown';
  let os = 'Unknown';
  let device = 'desktop';

  // ブラウザ判定
  if (userAgent.includes('Chrome') && !userAgent.includes('Edg')) {
    browser = 'Chrome';
  } else if (userAgent.includes('Safari') && !userAgent.includes('Chrome')) {
    browser = 'Safari';
  } else if (userAgent.includes('Firefox')) {
    browser = 'Firefox';
  } else if (userAgent.includes('Edg')) {
    browser = 'Edge';
  } else if (userAgent.includes('MSIE') || userAgent.includes('Trident')) {
    browser = 'IE';
  }

  // OS判定
  if (userAgent.includes('Windows')) {
    os = 'Windows';
  } else if (userAgent.includes('Mac OS')) {
    os = 'macOS';
  } else if (userAgent.includes('Linux')) {
    os = 'Linux';
  } else if (userAgent.includes('Android')) {
    os = 'Android';
  } else if (
    userAgent.includes('iOS') ||
    userAgent.includes('iPhone') ||
    userAgent.includes('iPad')
  ) {
    os = 'iOS';
  }

  // デバイス判定
  if (userAgent.includes('Mobile') || userAgent.includes('Android')) {
    device = 'mobile';
  } else if (userAgent.includes('Tablet') || userAgent.includes('iPad')) {
    device = 'tablet';
  }

  return { browser, os, device };
}

export function StoreTracking({ store }: StoreTrackingProps) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const params = useParams();
  const lastTrackedPath = useRef<string | null>(null);

  const organizationCode = params?.organizationCode as string;
  const storeCode = (params?.storeCode as string) || store?.code;

  // アクセスログを記録
  useEffect(() => {
    if (!store || !organizationCode || !storeCode) return;

    const currentPath = pathname + (searchParams.toString() ? `?${searchParams.toString()}` : '');

    // 同じパスで複数回呼び出されるのを防ぐ
    if (lastTrackedPath.current === currentPath) return;
    lastTrackedPath.current = currentPath;

    const sendAccessLog = async () => {
      try {
        const utmParams = getStoredUtmParams();

        if (!utmParams.fingerprintId || !utmParams.visitSessionId) {
          console.warn('Missing fingerprintId or visitSessionId for access log');
          return;
        }

        const userAgent = navigator.userAgent;
        const { browser, os, device } = parseUserAgent(userAgent);

        await generalControllerCreateAccessLog(organizationCode, storeCode, {
          fingerprintId: utmParams.fingerprintId,
          visitSessionId: utmParams.visitSessionId,
          url: window.location.href,
          referrer: document.referrer || undefined,
          utmSource: utmParams.utm_source,
          utmMedium: utmParams.utm_medium,
          utmCampaign: utmParams.utm_campaign,
          userAgent,
          browser,
          os,
          device,
          eventType: 'pageview',
        });
      } catch (error) {
        console.error('Failed to send access log:', error);
      }
    };

    sendAccessLog();
  }, [pathname, searchParams, store, organizationCode, storeCode]);

  // GA4のページビュートラッキング
  useEffect(() => {
    if (store?.ga4MeasurementId && window.gtag) {
      window.gtag('config', store.ga4MeasurementId, {
        page_path: pathname + (searchParams.toString() ? `?${searchParams.toString()}` : ''),
      });
    }
  }, [pathname, searchParams, store?.ga4MeasurementId]);

  // Meta Pixelのページビュートラッキング
  useEffect(() => {
    if (store?.metaPixelId && window.fbq) {
      window.fbq('track', 'PageView');
    }
  }, [pathname, searchParams, store?.metaPixelId]);

  if (!store) return null;

  const { ga4MeasurementId, gtmContainerId, metaPixelId, customScript } = store;

  // どのトラッキングIDもカスタムスクリプトも設定されていない場合は何も表示しない
  if (!ga4MeasurementId && !gtmContainerId && !metaPixelId && !customScript) {
    return null;
  }

  return (
    <>
      {/* Google Analytics 4 */}
      {ga4MeasurementId && (
        <>
          <Script
            src={`https://www.googletagmanager.com/gtag/js?id=${ga4MeasurementId}`}
            strategy="afterInteractive"
          />
          <Script id="ga4-init" strategy="afterInteractive">
            {`
              window.dataLayer = window.dataLayer || [];
              function gtag(){dataLayer.push(arguments);}
              gtag('js', new Date());
              gtag('config', '${ga4MeasurementId}');
            `}
          </Script>
        </>
      )}

      {/* Google Tag Manager */}
      {gtmContainerId && (
        <>
          <Script id="gtm-init" strategy="afterInteractive">
            {`
              (function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':
              new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],
              j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src=
              'https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);
              })(window,document,'script','dataLayer','${gtmContainerId}');
            `}
          </Script>
          {/* GTM noscript fallback */}
          <noscript>
            <iframe
              src={`https://www.googletagmanager.com/ns.html?id=${gtmContainerId}`}
              height="0"
              width="0"
              style={{ display: 'none', visibility: 'hidden' }}
            />
          </noscript>
        </>
      )}

      {/* Meta (Facebook) Pixel */}
      {metaPixelId && (
        <Script id="meta-pixel-init" strategy="afterInteractive">
          {`
            !function(f,b,e,v,n,t,s)
            {if(f.fbq)return;n=f.fbq=function(){n.callMethod?
            n.callMethod.apply(n,arguments):n.queue.push(arguments)};
            if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';
            n.queue=[];t=b.createElement(e);t.async=!0;
            t.src=v;s=b.getElementsByTagName(e)[0];
            s.parentNode.insertBefore(t,s)}(window, document,'script',
            'https://connect.facebook.net/en_US/fbevents.js');
            fbq('init', '${metaPixelId}');
            fbq('track', 'PageView');
          `}
        </Script>
      )}

      {/* Custom Script */}
      {customScript && <DangerousScript html={customScript} />}
    </>
  );
}
