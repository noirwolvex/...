import { Injectable, ServiceUnavailableException } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import nodemailer from "nodemailer";

@Injectable()
export class EmailService {
  constructor(private readonly config: ConfigService) {}

  async sendVerificationCode(email: string, code: string): Promise<void> {
    const host = this.config.get<string>("SMTP_HOST");
    const from = this.config.get<string>("SMTP_FROM");
    const port = Number(this.config.get<string>("SMTP_PORT") ?? 587);
    const user = this.config.get<string>("SMTP_USER");
    const pass = this.config.get<string>("SMTP_PASS");

    if (!host || !from || !Number.isInteger(port) || port < 1 || port > 65535) {
      throw new ServiceUnavailableException(
        "خدمة البريد غير مهيأة حالياً. أضف إعدادات SMTP للخادم ثم أعد طلب رمز التحقق."
      );
    }

    const transporter = nodemailer.createTransport({
      host,
      port,
      secure: port === 465,
      ...(user && pass ? { auth: { user, pass } } : {}),
      tls: { minVersion: "TLSv1.2" },
      connectionTimeout: 10_000,
      greetingTimeout: 10_000,
      socketTimeout: 15_000
    });

    try {
      await transporter.sendMail({
        from,
        to: email,
        subject: "رمز تأكيد حسابك",
        text: `رمز تأكيد حسابك هو: ${code}\n\nينتهي هذا الرمز خلال 15 دقيقة. إذا لم تطلب إنشاء الحساب فتجاهل هذه الرسالة.`,
        html: `<!doctype html><html lang="ar" dir="rtl"><body style="margin:0;background:#f5f7fa;font-family:Arial,sans-serif;padding:32px"><div style="max-width:480px;margin:auto;background:#fff;border:1px solid #e7ebf0;border-radius:20px;padding:32px;text-align:center"><div style="font-size:12px;letter-spacing:2px;color:#758092;font-weight:bold">BAHRAIN · GCC</div><h1 style="font-size:23px;color:#171a22">تأكيد البريد الإلكتروني</h1><p style="color:#758092;line-height:1.8">استخدم الرمز التالي لإكمال إنشاء حسابك:</p><div style="display:inline-block;padding:16px 28px;border-radius:14px;background:#f2f7fa;color:#171a22;font-size:30px;letter-spacing:8px;font-weight:bold">${code}</div><p style="color:#758092;font-size:12px;line-height:1.8;margin-top:24px">ينتهي الرمز خلال 15 دقيقة. لا تشارك هذا الرمز مع أي شخص.</p></div></body></html>`
      });
    } catch {
      throw new ServiceUnavailableException(
        "تعذر إرسال رسالة التحقق حالياً. أعد المحاولة بعد قليل."
      );
    } finally {
      transporter.close();
    }
  }
}