import { extractYouTubeVideoId, getYouTubeEmbedUrl } from './youtube-utils';

describe('extractYouTubeVideoId', () => {
  it('youtube.com/watch?v= 形式からIDを抽出する', () => {
    expect(extractYouTubeVideoId('https://www.youtube.com/watch?v=dQw4w9WgXcQ')).toBe(
      'dQw4w9WgXcQ',
    );
  });

  it('youtube.com/watch?v= 形式（www なし）からIDを抽出する', () => {
    expect(extractYouTubeVideoId('https://youtube.com/watch?v=dQw4w9WgXcQ')).toBe('dQw4w9WgXcQ');
  });

  it('youtu.be/ 形式からIDを抽出する', () => {
    expect(extractYouTubeVideoId('https://youtu.be/dQw4w9WgXcQ')).toBe('dQw4w9WgXcQ');
  });

  it('youtube.com/embed/ 形式からIDを抽出する', () => {
    expect(extractYouTubeVideoId('https://www.youtube.com/embed/dQw4w9WgXcQ')).toBe('dQw4w9WgXcQ');
  });

  it('追加のクエリパラメータがある場合でもIDを抽出する', () => {
    expect(extractYouTubeVideoId('https://www.youtube.com/watch?v=dQw4w9WgXcQ&t=120')).toBe(
      'dQw4w9WgXcQ',
    );
  });

  it('無効なURLの場合はnullを返す', () => {
    expect(extractYouTubeVideoId('https://example.com/video')).toBeNull();
  });

  it('空文字の場合はnullを返す', () => {
    expect(extractYouTubeVideoId('')).toBeNull();
  });

  it('YouTube URLだがvideo IDが短い場合はnullを返す', () => {
    expect(extractYouTubeVideoId('https://www.youtube.com/watch?v=abc')).toBeNull();
  });

  it('ハイフンやアンダースコアを含むIDを抽出する', () => {
    expect(extractYouTubeVideoId('https://youtu.be/a-B_c1D2e3F')).toBe('a-B_c1D2e3F');
  });
});

describe('getYouTubeEmbedUrl', () => {
  it('video IDからembed URLを生成する', () => {
    expect(getYouTubeEmbedUrl('dQw4w9WgXcQ')).toBe('https://www.youtube.com/embed/dQw4w9WgXcQ');
  });
});
