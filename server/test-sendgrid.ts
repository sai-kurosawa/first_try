/**
 * SendGrid メール送信テストスクリプト
 * 
 * 使用方法:
 * 1. SendGrid APIキーを取得して環境変数に設定
 * 2. このスクリプトを実行
 * 
 * 例:
 * SENDGRID_API_KEY=your-api-key SENDGRID_FROM_EMAIL=your-email@example.com npx ts-node test-sendgrid.ts
 */

import * as sgMail from '@sendgrid/mail';

async function testSendGrid() {
  const apiKey = process.env.SENDGRID_API_KEY;
  const fromEmail = process.env.SENDGRID_FROM_EMAIL || 'noreply@example.com';
  const toEmail = process.env.TEST_TO_EMAIL || process.env.SENDGRID_FROM_EMAIL || 'test@example.com';

  if (!apiKey) {
    console.error('❌ エラー: SENDGRID_API_KEY 環境変数が設定されていません');
    console.log('\n設定方法:');
    console.log('  export SENDGRID_API_KEY="your-api-key"');
    console.log('  export SENDGRID_FROM_EMAIL="your-email@example.com"');
    console.log('  export TEST_TO_EMAIL="recipient@example.com"  # オプション（デフォルトはSENDGRID_FROM_EMAIL）');
    process.exit(1);
  }

  if (!fromEmail || fromEmail === 'noreply@example.com') {
    console.warn('⚠️  警告: SENDGRID_FROM_EMAIL が設定されていません。デフォルト値を使用します。');
  }

  console.log('📧 SendGrid メール送信テストを開始します...\n');
  console.log(`送信元: ${fromEmail}`);
  console.log(`送信先: ${toEmail}`);

  try {
    // SendGrid APIキーを設定
    sgMail.setApiKey(apiKey);

    // テストメールを送信
    const msg = {
      to: toEmail,
      from: fromEmail,
      subject: 'SendGrid テストメール',
      text: `
これは SendGrid の疎通テストメールです。

送信日時: ${new Date().toLocaleString('ja-JP')}
送信元: ${fromEmail}
送信先: ${toEmail}

このメールが届いていれば、SendGrid の設定は正常に動作しています。
      `.trim(),
      html: `
<h2>SendGrid テストメール</h2>
<p>これは SendGrid の疎通テストメールです。</p>
<ul>
  <li>送信日時: ${new Date().toLocaleString('ja-JP')}</li>
  <li>送信元: ${fromEmail}</li>
  <li>送信先: ${toEmail}</li>
</ul>
<p>このメールが届いていれば、SendGrid の設定は正常に動作しています。</p>
      `.trim(),
    };

    console.log('メールを送信中...');
    const [response] = await sgMail.send(msg);
    
    const messageId = response.headers['x-message-id'];
    console.log('✅ メール送信成功！');
    console.log(`   メッセージID: ${messageId}`);
    console.log(`   ステータスコード: ${response.statusCode}`);
    console.log('\n📬 受信トレイを確認してください。');
    
  } catch (error: any) {
    console.error('❌ メール送信に失敗しました:');
    
    if (error.response) {
      console.error(`   ステータスコード: ${error.response.statusCode}`);
      console.error(`   エラー詳細:`, JSON.stringify(error.response.body, null, 2));
      
      // よくあるエラーの説明
      if (error.response?.statusCode === 403) {
        console.error('\n💡 ヒント: APIキーにメール送信の権限があるか確認してください。');
      } else if (error.response?.statusCode === 400) {
        const errorBody = error.response?.body;
        if (errorBody?.errors?.some((e: any) => e.message?.includes('Maximum credits exceeded'))) {
          console.error('\n💡 エラー原因: SendGridの送信上限に達しました。');
          console.error('   対処方法:');
          console.error('   1. SendGridダッシュボードで送信状況を確認');
          console.error('      → https://app.sendgrid.com/statistics');
          console.error('   2. 無料プランの場合、1日100通の制限があります');
          console.error('   3. 翌日まで待つか、有料プランにアップグレード');
          console.error('   4. アカウントの制限状態を確認');
        } else {
          console.error('\n💡 ヒント: 送信元メールアドレスがSendGridで認証されているか確認してください。');
        }
      }
    } else {
      console.error('   エラー:', error.message);
    }
    
    process.exit(1);
  }
}

testSendGrid();
