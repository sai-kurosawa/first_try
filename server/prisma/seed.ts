import { PrismaClient, Prisma } from '@prisma/client';
import * as bcrypt from 'bcrypt';
import { DEFAULT_JAPANESE_HOLIDAYS } from '../src/application/store/store-default-data';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting database seeding...');

  // Create Organizations
  const organizations = [
    {
      code: 'k-1',
      name: 'K-1',
      isActive: true,
      logo: 'https://placehold.jp/150x150.png',
      siteName: 'K-1 サイト',
      description: 'K-1 の説明文です。',
      imageUrl: 'https://placehold.jp/800x300.png',
    },
    {
      code: 'org2',
      name: '組織2',
      isActive: true,
      logo: 'https://placehold.jp/150x150.png',
      siteName: '組織2 サイト',
      description: '組織2の説明文です。',
      imageUrl: 'https://placehold.jp/800x300.png',
    },
  ];

  for (const orgData of organizations) {
    const existingOrg = await prisma.organization.findUnique({
      where: { code: orgData.code },
    });

    let org;
    if (!existingOrg) {
      org = await prisma.organization.create({
        data: orgData,
      });
      console.log(`✅ Created organization: ${org.name} (${org.code})`);
    } else {
      org = existingOrg;
      console.log(`ℹ️  Organization already exists: ${org.name} (${org.code})`);
    }

    // Create default employee for each organization
    const email = `staff@${orgData.code}.com`;
    const existingEmployee = await prisma.employee.findUnique({
      where: {
        email_organizationId: {
          email: email,
          organizationId: org.id,
        },
      },
    });

    if (!existingEmployee) {
      const hashedPassword = await bcrypt.hash('password', 10);
      const employee = await prisma.employee.create({
        data: {
          name: `${orgData.name} オーナー`,
          email: email,
          password: hashedPassword,
          organizationId: org.id,
          isActive: true,
          isOwner: true, // 最初の従業員をオーナーに設定
        },
      });
      console.log(`   ✅ Created employee (owner) for ${orgData.code}: ${employee.email}`);
    } else {
      console.log(`   ℹ️  Employee already exists for ${orgData.code}: ${existingEmployee.email}`);
    }

    // Create stores for general API
    const stores = [
      {
        code: `${orgData.code}-store1`,
        name: `${orgData.name} メイン店舗`,
        email: `main-store@${orgData.code}.example.com`,
        postalCode: '100-0001',
        prefecture: '東京都',
        address: '千代田区千代田1-1-1',
        phone: '03-1234-5678',
        logo: 'https://placehold.jp/150x150.png',
        siteName: `${orgData.name} メイン店舗サイト`,
        description: `${orgData.name} メイン店舗の説明文です。`,
        imageUrl: 'https://placehold.jp/800x300.png',
        mainColor: '#3B82F6',
        isActive: true,
        startTime: '09:00',
        endTime: '18:00',
        hours: {
          monday: '09:00-18:00',
          tuesday: '09:00-18:00',
          wednesday: '09:00-18:00',
          thursday: '09:00-18:00',
          friday: '09:00-18:00',
          saturday: '10:00-17:00',
          sunday: '',
          holiday: '',
        },
      },
      {
        code: `${orgData.code}-store2`,
        name: `${orgData.name} サブ店舗`,
        email: `sub-store@${orgData.code}.example.com`,
        postalCode: '150-0001',
        prefecture: '東京都',
        address: '渋谷区渋谷1-2-3',
        phone: '03-9876-5432',
        logo: 'https://placehold.jp/150x150.png',
        siteName: `${orgData.name} サブ店舗サイト`,
        description: `${orgData.name} サブ店舗の説明文です。`,
        imageUrl: 'https://placehold.jp/800x300.png',
        mainColor: '#10B981',
        isActive: true,
        startTime: '10:00',
        endTime: '19:00',
        hours: {
          monday: '10:00-19:00',
          tuesday: '10:00-19:00',
          wednesday: '10:00-19:00',
          thursday: '10:00-19:00',
          friday: '10:00-19:00',
          saturday: '10:00-18:00',
          sunday: '10:00-17:00',
          holiday: '',
        },
      },
      {
        code: `${orgData.code}-store3`,
        name: `${orgData.name} 非公開店舗`,
        email: null,
        postalCode: '200-0001',
        prefecture: '千葉県',
        address: '千葉市中央区中央1-1-1',
        phone: '043-1111-2222',
        logo: null,
        siteName: null,
        description: null,
        imageUrl: null,
        mainColor: null,
        isActive: false,
        hours: null,
      },
    ];

    for (const storeData of stores) {
      const existingStore = await prisma.store.findUnique({
        where: {
          code_organizationId: {
            code: storeData.code,
            organizationId: org.id,
          },
        },
      });

      if (!existingStore) {
        await prisma.store.create({
          data: {
            ...storeData,
            organizationId: org.id,
            hours: storeData.hours as any,
          },
        });
        console.log(`   ✅ Created store: ${storeData.name} (${storeData.code})`);
      }
    }

    // Get the first store for categories (use store1 if exists, otherwise get any store)
    const firstStore = await prisma.store.findFirst({
      where: {
        organizationId: org.id,
        code: `${orgData.code}-store1`,
      },
    });

    if (!firstStore) {
      console.log(`   ⚠️  No store found for ${orgData.code}, skipping category creation`);
    } else {
      // Create categories for each organization
      const categoryNames = [
        `${orgData.name} ${firstStore.name} キックボクシング`,
        `${orgData.name} ${firstStore.name} ブラジリアン柔術`,
        `${orgData.name} ${firstStore.name} ボクシング`,
        `${orgData.name} ${firstStore.name} キッズ`,
        `${orgData.name} ${firstStore.name} ヨガ`,
        `${orgData.name} ${firstStore.name} ピラティス`,
      ];

      let createdCount = 0;
      let existingCount = 0;

      for (const categoryName of categoryNames) {
        const existingCategory = await prisma.category.findFirst({
          where: {
            name: categoryName,
            organizationId: org.id,
            storeId: firstStore.id,
          },
        });

        if (!existingCategory) {
          await prisma.category.create({
            data: {
              name: categoryName,
              organizationId: org.id,
              storeId: firstStore.id,
            },
          });
          createdCount++;
        } else {
          existingCount++;
        }
      }

      if (createdCount > 0) {
        console.log(`   ✅ Created ${createdCount} categories for ${orgData.code}`);
      }
      if (existingCount > 0) {
        console.log(`   ℹ️  ${existingCount} categories already exist for ${orgData.code}`);
      }
    }

    // Create Mail Templates
    const mailTemplates = [
      {
        name: '予約確認メール',
        titleTemplate: '【{{orgName}} {{storeName}}】ご予約確認 - {{courseName}}',
        bodyTemplate: `{{customerName}} 様

この度はご予約いただきありがとうございます。
{{orgName}} {{storeName}} です。
以下の内容で予約を承りました。

【予約内容】
予約ID: {{reservationId}}
店舗名: {{storeName}}
店舗住所: {{storeAddress}}
店舗電話番号: {{storePhone}}
コース: {{courseName}}
日時: {{reservationDate}} {{startTime}} - {{endTime}}
人数: {{participantCount}}名
予約確認コード: {{confirmationCode}}

【ご連絡先】
お名前: {{customerName}}
メールアドレス: {{customerEmail}}
電話番号: {{customerPhone}}

【必要事項】
{{requirements}}

【持参物】
{{itemsToBring}}

【コースに関する注意事項】
{{courseNotes}}

【お客様からの備考】
{{reservationNotes}}

【メールマガジン受け取り】
{{isOptIn}}

{{selectedOptions}}
予約確認・キャンセルはこちら: {{confirmationUrl}}

当日はお気をつけてお越しください。
何かご不明な点がございましたら、お気軽にお問い合わせください。`,
        isActive: true,
      },
      {
        name: '予約リマインダー（3日前）',
        titleTemplate: '【{{orgName}} {{storeName}}】予約リマインダー - {{courseName}}',
        bodyTemplate: `{{customerName}} 様

{{reservationDate}} {{startTime}} - {{endTime}} の
{{courseName}}の予約が3日後に迫っております。

【予約内容】
予約ID: {{reservationId}}
店舗名: {{storeName}}
店舗住所: {{storeAddress}}
店舗電話番号: {{storePhone}}
コース: {{courseName}}
日時: {{reservationDate}} {{startTime}} - {{endTime}}
人数: {{participantCount}}名
予約確認コード: {{confirmationCode}}

【必要事項】
{{requirements}}

【持参物】
{{itemsToBring}}

【コースに関する注意事項】
{{courseNotes}}

【お客様からの備考】
{{reservationNotes}}

{{selectedOptions}}
予約確認・キャンセルはこちら: {{confirmationUrl}}

当日はお気をつけてお越しください。`,
        isActive: true,
      },
      {
        name: '予約リマインダー（1日前）',
        titleTemplate: '【{{orgName}} {{storeName}}】予約リマインダー - {{courseName}}',
        bodyTemplate: `{{customerName}} 様

{{reservationDate}} {{startTime}} - {{endTime}} の
{{courseName}}の予約が明日に迫っております。

【予約内容】
予約ID: {{reservationId}}
店舗名: {{storeName}}
店舗住所: {{storeAddress}}
店舗電話番号: {{storePhone}}
コース: {{courseName}}
日時: {{reservationDate}} {{startTime}} - {{endTime}}
人数: {{participantCount}}名
予約確認コード: {{confirmationCode}}

【必要事項】
{{requirements}}

【持参物】
{{itemsToBring}}

【コースに関する注意事項】
{{courseNotes}}

【お客様からの備考】
{{reservationNotes}}

{{selectedOptions}}
予約確認・キャンセルはこちら: {{confirmationUrl}}

当日はお気をつけてお越しください。`,
        isActive: true,
      },
      {
        name: '非アクティブテンプレート',
        titleTemplate: 'テストタイトル',
        bodyTemplate: 'テスト本文',
        isActive: false,
      },
    ];

    const createdMailTemplates: { id: string; name: string }[] = [];

    for (const templateData of mailTemplates) {
      const existingTemplate = await prisma.mailTemplate.findFirst({
        where: {
          name: templateData.name,
          organizationId: org.id,
        },
      });

      if (!existingTemplate) {
        // Get the first store for mail template
        const firstStoreForTemplate = await prisma.store.findFirst({
          where: {
            organizationId: org.id,
            isActive: true,
          },
        });

        if (firstStoreForTemplate) {
          const template = await prisma.mailTemplate.create({
            data: {
              ...templateData,
              organizationId: org.id,
              storeId: firstStoreForTemplate.id,
            },
          });
          createdMailTemplates.push({ id: template.id, name: template.name });
          console.log(`   ✅ Created mail template: ${template.name}`);
        } else {
          console.log(`   ⚠️  No active store found for mail template: ${templateData.name}`);
        }
      } else {
        createdMailTemplates.push({ id: existingTemplate.id, name: existingTemplate.name });
        console.log(`   ℹ️  Mail template already exists: ${existingTemplate.name}`);
      }
    }

    // Get a category for courses
    const courseCategory = await prisma.category.findFirst({
      where: {
        organizationId: org.id,
        isActive: true,
      },
    });

    // Get store1 for schedule assignment
    const store1 = await prisma.store.findUnique({
      where: {
        code_organizationId: {
          code: `${orgData.code}-store1`,
          organizationId: org.id,
        },
      },
    });

    if (courseCategory) {
      // Create published courses
      const now = new Date();
      const validStartAt = new Date(now);
      validStartAt.setMonth(now.getMonth() - 1);
      const validEndAt = new Date(now);
      validEndAt.setMonth(now.getMonth() + 6);

      const confirmationTemplate = createdMailTemplates.find((t) => t.name === '予約確認メール');

      const courses = [
        {
          name: `${orgData.name} ${store1?.name} 初級ヨガクラス`,
          description: `${orgData.name} ${store1?.name} の初心者向けのヨガクラスです。基本的なポーズを学びます。`,
          storeId: store1?.id,
          categoryId: courseCategory.id,
          capacity: 20,
          duration: 60,
          basePrice: 3000,
          isActive: true,
          validStartAt,
          validEndAt,
          requirements: '動きやすい服装',
          itemsToBring: 'ヨガマット、タオル',
          notes: '初回参加の方は15分前にご来店ください',
          imageUrl: 'https://placehold.jp/400x300.png',
          confirmationMailTemplateId: confirmationTemplate?.id,
          reservationFormFields: [
            {
              label: '緊急連絡先',
              type: 'tel',
              required: true,
              placeholder: '090-1234-5678',
              order: 1,
            },
            {
              label: '経験レベル',
              type: 'select',
              required: false,
              options: '初心者,中級者,上級者',
              order: 2,
            },
            {
              label: 'アレルギー情報',
              type: 'textarea',
              required: false,
              helpText: 'アレルギーがある場合はご記入ください',
              order: 3,
            },
          ],
        },
        {
          name: `${orgData.name} ${store1?.name} 中級ピラティスクラス`,
          description: `${orgData.name} ${store1?.name} の中級者向けのピラティスクラスです。体幹を鍛えます。`,
          storeId: store1?.id,
          categoryId: courseCategory.id,
          capacity: 15,
          duration: 90,
          basePrice: 4000,
          isActive: true,
          validStartAt,
          validEndAt,
          requirements: 'ピラティス経験6ヶ月以上',
          itemsToBring: 'マット、タオル、水',
          notes: null,
          imageUrl: 'https://placehold.jp/400x300.png',
          confirmationMailTemplateId: confirmationTemplate?.id,
          reservationFormFields: [
            {
              label: '性別',
              type: 'radio',
              required: false,
              options: '男性,女性,その他,回答しない',
              order: 1,
            },
            {
              label: 'レンタル備品',
              type: 'checkbox',
              required: false,
              options: 'マット,タオル,水',
              order: 2,
            },
            {
              label: '既往歴',
              type: 'textarea',
              required: false,
              helpText: '運動制限がある場合はご記入ください',
              order: 3,
            },
          ],
        },
        {
          name: `${orgData.name} ${store1?.name} 未公開コース`,
          description: `${orgData.name} ${store1?.name} のまだ公開されていないコースです。`,
          categoryId: courseCategory.id,
          capacity: 10,
          duration: 60,
          basePrice: 2000,
          isActive: false,
          validStartAt: null,
          validEndAt: null,
          requirements: null,
          itemsToBring: null,
          notes: null,
          imageUrl: null,
          confirmationMailTemplateId: null,
          reservationFormFields: Prisma.JsonNull,
        },
      ];

      for (const courseData of courses) {
        const existingCourse = await prisma.course.findFirst({
          where: {
            name: courseData.name,
            organizationId: org.id,
          },
        });

        if (!existingCourse) {
          const course = await prisma.course.create({
            data: {
              ...courseData,
              organizationId: org.id,
              storeId: store1!.id,
            },
          });
          console.log(
            `   ✅ Created course: ${course.name}${courseData.confirmationMailTemplateId ? ' (with mail template)' : ''}`,
          );

          // Create schedules for active courses only
          if (course.isActive) {
            // Create schedule for next week
            const scheduleStart = new Date(now);
            scheduleStart.setDate(now.getDate() + 7);
            scheduleStart.setHours(10, 0, 0, 0);
            const scheduleEnd = new Date(scheduleStart);
            scheduleEnd.setHours(scheduleStart.getHours() + course.duration / 60);

            // Extract time from scheduleStart and scheduleEnd (HH:mm format)
            const scheduleStartTimeStr = `${String(scheduleStart.getHours()).padStart(2, '0')}:${String(scheduleStart.getMinutes()).padStart(2, '0')}`;
            const scheduleEndTimeStr = `${String(scheduleEnd.getHours()).padStart(2, '0')}:${String(scheduleEnd.getMinutes()).padStart(2, '0')}`;

            const schedule = await prisma.schedule.create({
              data: {
                courseId: course.id,
                organizationId: org.id,
                startTime: scheduleStartTimeStr,
                endTime: scheduleEndTimeStr,
                isActive: true,
                storeId: store1!.id,
                recurrenceStartAt: null,
                recurrenceEndAt: null,
                recurrencePattern: null,
                recurrenceCount: null,
                exceptionDates: null,
              },
            });
            console.log(`      ✅ Created schedule for ${course.name}`);

            // Create sessions for the next 4 weeks
            for (let week = 0; week < 4; week++) {
              const sessionStart = new Date(scheduleStart);
              sessionStart.setDate(scheduleStart.getDate() + week * 7);
              const sessionEnd = new Date(sessionStart);
              sessionEnd.setMinutes(sessionStart.getMinutes() + course.duration);

              // Skip if session is in the past
              if (sessionStart > now) {
                await prisma.session.create({
                  data: {
                    scheduleId: schedule.id,
                    courseId: course.id,
                    storeId: store1!.id,
                    organizationId: org.id,
                    startAt: sessionStart,
                    endAt: sessionEnd,
                    isActive: true,
                  },
                });
              }
            }
            console.log(`      ✅ Created sessions for ${course.name}`);
          }

          // Create CourseReminderMailTemplate associations for active courses
          if (course.isActive) {
            const reminderTemplates = createdMailTemplates.filter(
              (t) => t.name.includes('リマインダー') && t.name !== '非アクティブテンプレート',
            );

            // hoursBeforeのマッピング（テンプレート名から判定）
            const hoursBeforeMap: Record<string, number> = {
              '予約リマインダー（3日前）': 72,
              '予約リマインダー（1日前）': 24,
            };

            for (const template of reminderTemplates) {
              const existingReminderTemplate = await prisma.courseReminderMailTemplate.findUnique({
                where: {
                  courseId_mailTemplateId: {
                    courseId: course.id,
                    mailTemplateId: template.id,
                  },
                },
              });

              if (!existingReminderTemplate) {
                await prisma.courseReminderMailTemplate.create({
                  data: {
                    courseId: course.id,
                    mailTemplateId: template.id,
                    hoursBefore: hoursBeforeMap[template.name] || 0,
                    storeId: course.storeId,
                    organizationId: org.id,
                  },
                });
                console.log(
                  `      ✅ Created reminder mail template association: ${template.name} for ${course.name}`,
                );
              }
            }
          }
        }
      }
    }

    // Create sample customers for testing reservations
    const customerDataList = [
      {
        name: `${orgData.name} 山田太郎`,
        email: `yamada-${orgData.code}@example.com`,
        phone: '090-1234-5678',
      },
      {
        name: `${orgData.name} 佐藤花子`,
        email: `sato-${orgData.code}@example.com`,
        phone: '080-9876-5432',
      },
    ];

    for (const customerData of customerDataList) {
      const existingCustomer = await prisma.customer.findFirst({
        where: {
          email: customerData.email,
          organizationId: org.id,
        },
      });

      if (!existingCustomer) {
        await prisma.customer.create({
          data: {
            ...customerData,
            organizationId: org.id,
            storeId: store1!.id,
          },
        });
        console.log(`   ✅ Created customer: ${customerData.name}`);
      }
    }

    // Get employee for memo creation and EmployeeStore associations
    const employeeForMemos = await prisma.employee.findFirst({
      where: {
        organizationId: org.id,
        isActive: true,
      },
    });

    // Create sample reservations
    const customers = await prisma.customer.findMany({
      where: {
        organizationId: org.id,
      },
    });

    const sessions = await prisma.session.findMany({
      where: {
        organizationId: org.id,
        isActive: true,
        startAt: {
          gt: new Date(), // Future sessions only
        },
      },
      include: {
        schedule: true,
        course: true,
        store: true,
      },
      take: 5, // Limit to first 5 sessions
    });

    // Helper function to generate confirmation code
    const generateConfirmationCode = (): string => {
      const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
      let result = '';
      for (let i = 0; i < 8; i++) {
        result += chars.charAt(Math.floor(Math.random() * chars.length));
      }
      return result;
    };

    if (customers.length > 0 && sessions.length > 0) {
      const reservationStatuses = ['NEW', 'COMPLETED', 'CANCELLED', 'NO_SHOW'] as const;

      // Create reservations for different statuses
      for (let i = 0; i < Math.min(3, sessions.length); i++) {
        const session = sessions[i];
        const customer = customers[i % customers.length];
        const status = reservationStatuses[i % reservationStatuses.length];

        // Skip if reservation already exists for this session and customer
        const existingReservation = await prisma.reservation.findFirst({
          where: {
            sessionId: session.id,
            customerId: customer.id,
          },
        });

        if (!existingReservation) {
          const reservation = await prisma.reservation.create({
            data: {
              sessionId: session.id,
              customerId: customer.id,
              name: customer.name,
              email: customer.email,
              phone: customer.phone,
              notes: i === 0 ? 'シードデータからの備考です。' : undefined,
              isOptIn: i === 0,
              scheduleId: session.scheduleId,
              courseId: session.courseId,
              storeId: session.storeId,
              organizationId: org.id,
              participantCount: i === 0 ? 2 : 1, // First reservation has 2 participants
              status: status,
              confirmationCode: generateConfirmationCode(),
              selectedOptions: i === 0 ? { specialRequest: '車椅子での参加希望' } : undefined,
              utmSource: i === 0 ? 'google' : undefined,
              utmMedium: i === 0 ? 'cpc' : undefined,
              utmCampaign: i === 0 ? 'summer_campaign' : undefined,
              fingerprintId: 'sample-fingerprint-id',
            },
          });
          console.log(
            `   ✅ Created reservation: ${customer.name} - ${session.course.name} (${status})`,
          );

          // Create ReservationEmailHistory for some reservations
          // Only create email history for NEW and COMPLETED statuses
          if (status === 'NEW' || status === 'COMPLETED') {
            // Get the confirmation mail template
            const confirmationTemplate = createdMailTemplates.find(
              (t) => t.name === '予約確認メール',
            );

            if (confirmationTemplate) {
              // Create email history entry
              const sentAt = new Date();
              sentAt.setHours(sentAt.getHours() - i); // Different sent times for each reservation

              await prisma.reservationEmailHistory.create({
                data: {
                  reservationId: reservation.id,
                  mailTemplateId: confirmationTemplate.id,
                  storeId: reservation.storeId,
                  organizationId: org.id,
                  direction: 'SENT',
                  sentAt: sentAt,
                  title: `【${session.store.name}】ご予約確認 - ${session.course.name}`,
                  content: `${customer.name} 様\n\nこの度はご予約いただきありがとうございます。\n${session.store.name} です。\n以下の内容で予約を承りました。\n\n【予約内容】\n店舗名: ${session.store.name}\nコース: ${session.course.name}\n日時: ${session.startAt.toLocaleDateString('ja-JP')} ${session.startAt.toLocaleTimeString('ja-JP', { hour: '2-digit', minute: '2-digit' })} - ${session.endAt.toLocaleTimeString('ja-JP', { hour: '2-digit', minute: '2-digit' })}\n人数: ${reservation.participantCount}名\n予約確認コード: ${reservation.confirmationCode}\n\n当日はお気をつけてお越しください。`,
                  fromEmail: 'noreply@example.com',
                  toEmail: customer.email,
                  messageId: `msg-${reservation.id.substring(0, 8)}-${Date.now()}`,
                },
              });
              console.log(
                `   ✅ Created email history for reservation: ${customer.name} - ${session.course.name}`,
              );
            }

            // Create ReservationMemo for some reservations
            if (employeeForMemos && (status === 'NEW' || status === 'COMPLETED')) {
              const memoContents = [
                '顧客から特別な要望あり。車椅子での参加希望。',
                '当日は早めに到着予定とのこと。',
                '初回参加のため、丁寧に案内をお願いします。',
              ];

              const memoContent = memoContents[i % memoContents.length];

              // @ts-ignore - Prisma client may not have been regenerated
              await prisma.reservationMemo.create({
                data: {
                  reservationId: reservation.id,
                  createdBy: employeeForMemos.id,
                  storeId: reservation.storeId,
                  organizationId: org.id,
                  content: memoContent,
                },
              });
              console.log(
                `   ✅ Created memo for reservation: ${customer.name} - ${session.course.name}`,
              );
            }
          }
        }
      }
    }

    // Create EmployeeStore associations
    if (employeeForMemos && store1) {
      const existingEmployeeStore = await prisma.employeeStore.findUnique({
        where: {
          employeeId_storeId: {
            employeeId: employeeForMemos.id,
            storeId: store1.id,
          },
        },
      });

      if (!existingEmployeeStore) {
        await prisma.employeeStore.create({
          data: {
            employeeId: employeeForMemos.id,
            storeId: store1.id,
            organizationId: org.id,
          },
        });
        console.log(`   ✅ Created EmployeeStore association for ${orgData.code}`);
      }
    }

    // Create Japanese holidays for all stores

    // Get all active stores for this organization
    const allStores = await prisma.store.findMany({
      where: {
        organizationId: org.id,
        isActive: true,
      },
    });

    let createdHolidayCount = 0;
    let existingHolidayCount = 0;

    for (const store of allStores) {
      for (const holidayData of DEFAULT_JAPANESE_HOLIDAYS) {
        // 日付文字列（yyyy-MM-dd）をJST midnightのDateオブジェクトに変換
        const holidayDate = new Date(holidayData.date + 'T00:00:00+09:00');

        // JST形式で既存チェック
        const existingHoliday = await prisma.holiday.findFirst({
          where: {
            date: holidayDate,
            organizationId: org.id,
            storeId: store.id,
          },
        });

        if (existingHoliday) {
          existingHolidayCount++;
          continue;
        }

        // 旧UTC midnight形式（00:00:00Z）のデータがあれば上書き
        const oldUtcDate = new Date(holidayData.date + 'T00:00:00.000Z');
        const oldHoliday = await prisma.holiday.findFirst({
          where: {
            date: oldUtcDate,
            organizationId: org.id,
            storeId: store.id,
          },
        });

        if (oldHoliday) {
          await prisma.holiday.update({
            where: { id: oldHoliday.id },
            data: { date: holidayDate },
          });
          createdHolidayCount++;
          continue;
        }

        // 祝日を作成
        await prisma.holiday.create({
          data: {
            name: holidayData.name,
            date: holidayDate,
            organizationId: org.id,
            storeId: store.id,
          },
        });
        createdHolidayCount++;
      }
    }

    if (createdHolidayCount > 0) {
      console.log(`   ✅ Created ${createdHolidayCount} holidays for ${orgData.code}`);
    }
    if (existingHolidayCount > 0) {
      console.log(`   ℹ️  ${existingHolidayCount} holidays already exist for ${orgData.code}`);
    }
  }

  console.log('🌱 Seeding completed!');
}

main()
  .catch((e) => {
    console.error('❌ Seeding failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
