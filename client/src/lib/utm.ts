/**
 * UTMパラメータを扱うユーティリティ関数
 */

const UTM_PARAMS = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term'] as const;

export type UtmParams = {
  utm_source?: string;
  utm_medium?: string;
  utm_campaign?: string;
  utm_content?: string;
  utm_term?: string;
  fingerprintId?: string;
  visitSessionId?: string;
};

/**
 * URLからUTMパラメータを取得
 */
export function getUtmParamsFromUrl(searchParams: URLSearchParams): UtmParams {
  const params: UtmParams = {};
  UTM_PARAMS.forEach((param) => {
    const value = searchParams.get(param);
    if (value) {
      params[param] = value;
    }
  });
  return params;
}

/**
 * URLSearchParamsからUTMパラメータを取得
 */
export function getUtmParamsFromSearchParams(searchParams: URLSearchParams): UtmParams {
  return getUtmParamsFromUrl(searchParams);
}

/**
 * パスが管理画面かどうかを判定
 */
export function isManagePath(path: string): boolean {
  return path.includes('/manage');
}
