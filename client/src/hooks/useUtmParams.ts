'use client';

import { useSearchParams, usePathname } from 'next/navigation';
import { useEffect, useState, useMemo } from 'react';
import { getUtmParamsFromSearchParams, type UtmParams, isManagePath } from '@/lib/utm';

const UTM_STORAGE_KEY = 'utm_params';

const SESSION_ID_KEY = 'visit_session_id';

/**
 * セッションIDを生成（UUID v4形式）
 */
function generateSessionId(): string {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  // フォールバック: UUID v4形式のIDを生成
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

/**
 * sessionStorageからセッションIDを取得、なければ生成して保存
 */
export function getOrCreateVisitSessionId(): string | undefined {
  if (typeof window === 'undefined') {
    return undefined;
  }

  try {
    let sessionId = sessionStorage.getItem(SESSION_ID_KEY);

    if (!sessionId) {
      sessionId = generateSessionId();
      sessionStorage.setItem(SESSION_ID_KEY, sessionId);
    }

    return sessionId;
  } catch (error) {
    console.error('Failed to get or create visit session id:', error);
    return undefined;
  }
}

/**
 * 簡易的な指紋IDを生成（ライブラリを使用しない）
 */
export async function getFingerprintId(): Promise<string | undefined> {
  if (typeof window === 'undefined') {
    return undefined;
  }

  try {
    // navigator情報から簡易的な指紋を作成
    const { userAgent, language, hardwareConcurrency } = window.navigator;
    const deviceMemory = (window.navigator as any).deviceMemory || '';
    const { width, height, colorDepth, pixelDepth } = window.screen;
    const timezone = Intl?.DateTimeFormat().resolvedOptions().timeZone || '';

    const rawData = [
      userAgent,
      language,
      hardwareConcurrency,
      deviceMemory,
      width,
      height,
      colorDepth,
      pixelDepth,
      timezone,
    ].join('|');

    // SHA-256でハッシュ化
    const msgUint8 = new TextEncoder().encode(rawData);
    const hashBuffer = await window.crypto.subtle.digest('SHA-256', msgUint8);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    const hashHex = hashArray.map((b) => b.toString(16).padStart(2, '0')).join('');

    return hashHex;
  } catch (error) {
    console.error('Failed to generate fingerprint:', error);
    // 失敗した場合はランダムなUUIDをフォールバックとして使用
    return generateSessionId();
  }
}

/**
 * localStorageからUTMパラメータを取得（初期化用）
 */
export function getStoredUtmParams(): UtmParams {
  if (typeof window === 'undefined') {
    return {};
  }
  const stored = localStorage.getItem(UTM_STORAGE_KEY);
  if (stored) {
    try {
      return JSON.parse(stored) as UtmParams;
    } catch {
      // パースエラーの場合は空オブジェクトを返す
      return {};
    }
  }
  return {};
}

/**
 * UTMパラメータを取得・保持するフック
 * 管理画面以外では、UTMパラメータとFingerprintJSのvisitorIdをlocalStorageに保存して引き回す
 */
export function useUtmParams(): UtmParams {
  const searchParams = useSearchParams();
  const pathname = usePathname();
  // 初期状態をlocalStorageから読み込む
  const [storedUtmParams, setStoredUtmParams] = useState<UtmParams>(getStoredUtmParams);

  // 管理画面の場合はUTMパラメータを保持しない
  const isManage = useMemo(() => isManagePath(pathname), [pathname]);

  useEffect(() => {
    if (typeof window === 'undefined') return;

    // 管理画面の場合は何もしない
    if (isManage) {
      return;
    }

    const updateUtmParams = async () => {
      // URLからUTMパラメータを取得
      const urlUtmParams = getUtmParamsFromSearchParams(searchParams);

      // FingerprintJSでvisitorIdを取得
      const fingerprintId = await getFingerprintId();

      // sessionStorageからセッションIDを取得または生成
      const visitSessionId = getOrCreateVisitSessionId();

      // 既存のlocalStorageの値を取得
      const existingParams = getStoredUtmParams();

      // 新しいパラメータをマージ
      const newParams: UtmParams = {
        ...existingParams,
        ...urlUtmParams, // URLのUTMパラメータで上書き
        fingerprintId: fingerprintId || existingParams.fingerprintId, // fingerprintIdは既存の値があれば保持
        visitSessionId: visitSessionId || existingParams.visitSessionId, // visitSessionIdは既存の値があれば保持
      };

      // localStorageに保存
      localStorage.setItem(UTM_STORAGE_KEY, JSON.stringify(newParams));
      setStoredUtmParams(newParams);
    };

    updateUtmParams();
  }, [searchParams, isManage]);

  // localStorageから取得したUTMパラメータを返す（URLには表示しない）
  return storedUtmParams;
}
