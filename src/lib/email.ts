import type { Locale } from "@/i18n/types";
import { getAuthError } from "@/lib/auth-errors";

const RESEND_API_URL = "https://api.resend.com/emails";

interface EmailCopy {
  lang: string;
  subject: (code: string) => string;
  title: string;
  heading: string;
  intro: (email: string) => string;
  expiry: string;
  ignore: string;
  footer: (year: number) => string;
}

const EMAIL_COPY: Record<Locale, EmailCopy> = {
  "zh-CN": {
    lang: "zh-CN",
    subject: (code) => `${code} 是你的 Instagram 验证码`,
    title: "Instagram 验证码",
    heading: "确认你的电子邮箱",
    intro: (email) =>
      `你好，你正在使用 <strong style="color:#262626;font-weight:600;">${email}</strong> 创建 Instagram 账户。请在注册页面输入以下 6 位验证码：`,
    expiry: `此验证码将在 <strong style="color:#262626;">10 分钟</strong>后失效，请勿将验证码分享给任何人。`,
    ignore: "如果这不是你的操作，可以安全地忽略这封邮件。",
    footer: (year) => `© ${year} Instagram from Meta · 此邮件由系统自动发送，请勿直接回复。`,
  },
  "zh-TW": {
    lang: "zh-TW",
    subject: (code) => `${code} 是你的 Instagram 驗證碼`,
    title: "Instagram 驗證碼",
    heading: "確認你的電子郵件",
    intro: (email) =>
      `你好，你正在使用 <strong style="color:#262626;font-weight:600;">${email}</strong> 建立 Instagram 帳號。請在註冊頁面輸入以下 6 位數驗證碼：`,
    expiry: `此驗證碼將在 <strong style="color:#262626;">10 分鐘</strong>後失效，請勿將驗證碼分享給任何人。`,
    ignore: "如果這不是你的操作，可以安全地忽略這封郵件。",
    footer: (year) => `© ${year} Instagram from Meta · 此郵件由系統自動發送，請勿直接回覆。`,
  },
  en: {
    lang: "en",
    subject: (code) => `${code} is your Instagram code`,
    title: "Instagram Verification Code",
    heading: "Confirm your email address",
    intro: (email) =>
      `Hi, you're creating an Instagram account with <strong style="color:#262626;font-weight:600;">${email}</strong>. Enter the 6-digit code below on the sign-up page:`,
    expiry: `This code expires in <strong style="color:#262626;">10 minutes</strong>. Please don't share it with anyone.`,
    ignore: "If you didn't request this, you can safely ignore this email.",
    footer: (year) => `© ${year} Instagram from Meta · This is an automated message, please do not reply.`,
  },
  ja: {
    lang: "ja",
    subject: (code) => `${code} はInstagramの認証コードです`,
    title: "Instagram 認証コード",
    heading: "メールアドレスを確認してください",
    intro: (email) =>
      `こんにちは。<strong style="color:#262626;font-weight:600;">${email}</strong> を使用してInstagramアカウントを作成しています。登録ページで以下の6桁の認証コードを入力してください：`,
    expiry: `このコードは <strong style="color:#262626;">10分間</strong> 有効です。他の人と共有しないでください。`,
    ignore: "この操作に心当たりがない場合は、このメールを無視してください。",
    footer: (year) => `© ${year} Instagram from Meta · このメールは自動送信されています。返信はできません。`,
  },
  ko: {
    lang: "ko",
    subject: (code) => `${code}은(는) Instagram 인증 코드입니다`,
    title: "Instagram 인증 코드",
    heading: "이메일 주소를 확인해 주세요",
    intro: (email) =>
      `안녕하세요. <strong style="color:#262626;font-weight:600;">${email}</strong> 주소로 Instagram 계정을 만들고 있습니다. 가입 페이지에 아래 6자리 인증 코드를 입력해 주세요:`,
    expiry: `이 코드는 <strong style="color:#262626;">10분</strong> 후 만료됩니다. 다른 사람과 공유하지 마세요.`,
    ignore: "본인이 요청하지 않은 경우 이 이메일을 무시하셔도 됩니다.",
    footer: (year) => `© ${year} Instagram from Meta · 본 메일은 발신 전용입니다.`,
  },
};

export function buildVerificationEmailHtml(code: string, email: string, locale: Locale = "zh-CN") {
  const copy = EMAIL_COPY[locale] || EMAIL_COPY["zh-CN"];
  const year = new Date().getFullYear();

  return `<!DOCTYPE html>
<html lang="${copy.lang}">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${copy.title}</title>
</head>
<body style="margin:0;padding:0;background-color:#fafafa;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#262626;-webkit-font-smoothing:antialiased;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color:#fafafa;padding:40px 16px;">
    <tr>
      <td align="center">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="max-width:480px;background-color:#ffffff;border:1px solid #dbdbdb;border-radius:12px;overflow:hidden;">
          <!-- Top Gradient Bar -->
          <tr>
            <td style="height:4px;background:linear-gradient(90deg,#FFD600 0%,#FF7A00 30%,#FF0169 65%,#D300C5 100%);font-size:0;line-height:0;">&nbsp;</td>
          </tr>

          <!-- Header Brand -->
          <tr>
            <td align="center" style="padding:36px 32px 16px;">
              <div style="display:inline-block;width:44px;height:44px;border-radius:12px;background:linear-gradient(45deg,#FFD600 0%,#FF7A00 28%,#FF0169 62%,#D300C5 100%);text-align:center;line-height:44px;margin-bottom:14px;">
                <span style="display:inline-block;width:22px;height:22px;border:2.5px solid #ffffff;border-radius:6px;vertical-align:middle;box-sizing:border-box;"></span>
              </div>
              <div style="font-size:24px;font-weight:700;letter-spacing:-0.4px;color:#111111;">
                Instagram
              </div>
            </td>
          </tr>

          <!-- Body Copy -->
          <tr>
            <td style="padding:8px 36px 0;text-align:center;">
              <h1 style="margin:0 0 12px;font-size:20px;font-weight:600;color:#111111;line-height:1.35;">
                ${copy.heading}
              </h1>
              <p style="margin:0 0 24px;font-size:14px;line-height:1.6;color:#737373;">
                ${copy.intro(email)}
              </p>
            </td>
          </tr>

          <!-- Verification Code Box -->
          <tr>
            <td align="center" style="padding:0 36px 24px;">
              <div style="background-color:#f5f5f5;border:1px solid #efefef;border-radius:12px;padding:20px 16px;">
                <span style="font-family:'SFMono-Regular',Consolas,'Liberation Mono',Menlo,monospace;font-size:34px;font-weight:700;letter-spacing:10px;color:#111111;padding-left:10px;">
                  ${code}
                </span>
              </div>
            </td>
          </tr>

          <!-- Expiry & Security Note -->
          <tr>
            <td style="padding:0 36px 32px;text-align:center;">
              <p style="margin:0 0 10px;font-size:13px;line-height:1.6;color:#737373;">
                ${copy.expiry}
              </p>
              <p style="margin:0;font-size:12px;line-height:1.5;color:#8e8e8e;">
                ${copy.ignore}
              </p>
            </td>
          </tr>

          <!-- Divider -->
          <tr>
            <td style="padding:0 36px;">
              <div style="height:1px;background-color:#efefef;"></div>
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td align="center" style="padding:20px 36px 28px;">
              <div style="font-size:12px;color:#8e8e8e;margin-bottom:4px;">from</div>
              <div style="font-size:14px;font-weight:600;letter-spacing:0.3px;color:#262626;margin-bottom:10px;">
                Meta
              </div>
              <div style="font-size:11px;color:#a8a8a8;line-height:1.5;">
                ${copy.footer(year)}
              </div>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

export async function sendVerificationEmail(to: string, code: string, locale: Locale = "zh-CN") {
  const apiKey = process.env.RESEND_API_KEY?.trim();
  const from = process.env.RESEND_FROM?.trim() || "Instagram <onboarding@resend.dev>";

  if (!apiKey) {
    throw new Error(getAuthError(locale, "RESEND_KEY_MISSING"));
  }

  const copy = EMAIL_COPY[locale] || EMAIL_COPY["zh-CN"];

  const res = await fetch(RESEND_API_URL, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from,
      to: [to],
      subject: copy.subject(code),
      html: buildVerificationEmailHtml(code, to, locale),
    }),
  });

  if (!res.ok) {
    const errData = await res.json().catch(() => ({}));
    const msg =
      typeof errData?.message === "string"
        ? errData.message
        : getAuthError(locale, "EMAIL_SEND_FAILED");
    throw new Error(msg);
  }

  return res.json();
}

const RESET_EMAIL_COPY: Record<Locale, EmailCopy> = {
  "zh-CN": {
    lang: "zh-CN",
    subject: (code) => `${code} 是你的 Instagram 重置密码验证码`,
    title: "重置 Instagram 密码",
    heading: "重置你的密码",
    intro: (email) =>
      `你好，我们收到了重置 <strong style="color:#262626;font-weight:600;">${email}</strong> 对应账户密码的请求。请在页面输入以下 6 位验证码：`,
    expiry: `此验证码将在 <strong style="color:#262626;">10 分钟</strong>后失效，请勿将验证码分享给任何人。`,
    ignore: "如果这不是你本人操作，请忽略此邮件，你的密码不会被修改。",
    footer: (year) => `© ${year} Instagram from Meta · 此邮件由系统自动发送，请勿直接回复。`,
  },
  "zh-TW": {
    lang: "zh-TW",
    subject: (code) => `${code} 是你的 Instagram 重設密碼驗證碼`,
    title: "重設 Instagram 密碼",
    heading: "重設你的密碼",
    intro: (email) =>
      `你好，我們收到了重設 <strong style="color:#262626;font-weight:600;">${email}</strong> 對應帳號密碼的要求。請在頁面輸入以下 6 位數驗證碼：`,
    expiry: `此驗證碼將在 <strong style="color:#262626;">10 分鐘</strong>後失效，請勿將驗證碼分享給任何人。`,
    ignore: "如果這不是你本人操作，請忽略這封郵件，你的密碼不會被修改。",
    footer: (year) => `© ${year} Instagram from Meta · 此郵件由系統自動發送，請勿直接回覆。`,
  },
  en: {
    lang: "en",
    subject: (code) => `${code} is your Instagram password reset code`,
    title: "Reset your Instagram password",
    heading: "Reset your password",
    intro: (email) =>
      `Hi, we received a request to reset the password for <strong style="color:#262626;font-weight:600;">${email}</strong>. Enter the 6-digit code below to set a new password:`,
    expiry: `This code expires in <strong style="color:#262626;">10 minutes</strong>. Please don't share it with anyone.`,
    ignore: "If you didn't request a password reset, you can safely ignore this email.",
    footer: (year) => `© ${year} Instagram from Meta · This is an automated message, please do not reply.`,
  },
  ja: {
    lang: "ja",
    subject: (code) => `${code} はInstagramのパスワードリセットコードです`,
    title: "Instagram パスワードのリセット",
    heading: "パスワードをリセット",
    intro: (email) =>
      `こんにちは。<strong style="color:#262626;font-weight:600;">${email}</strong> のパスワードリセットがリクエストされました。以下の6桁の認証コードを入力して新しいパスワードを設定してください：`,
    expiry: `このコードは <strong style="color:#262626;">10分間</strong> 有効です。他の人と共有しないでください。`,
    ignore: "心当たりがない場合は、このメールを無視してください。パスワードは変更されません。",
    footer: (year) => `© ${year} Instagram from Meta · このメールは自動送信されています。返信はできません。`,
  },
  ko: {
    lang: "ko",
    subject: (code) => `${code}은(는) Instagram 비밀번호 재설정 코드입니다`,
    title: "Instagram 비밀번호 재설정",
    heading: "비밀번호 재설정",
    intro: (email) =>
      `안녕하세요. <strong style="color:#262626;font-weight:600;">${email}</strong> 계정의 비밀번호 재설정이 요청되었습니다. 아래 6자리 인증 코드를 입력해 새 비밀번호를 설정해 주세요:`,
    expiry: `이 코드는 <strong style="color:#262626;">10분</strong> 후 만료됩니다. 다른 사람과 공유하지 마세요.`,
    ignore: "본인이 요청하지 않은 경우 이 이메일을 무시하셔도 됩니다. 비밀번호는 변경되지 않습니다.",
    footer: (year) => `© ${year} Instagram from Meta · 본 메일은 발신 전용입니다.`,
  },
};

export async function sendPasswordResetEmail(to: string, code: string, locale: Locale = "zh-CN") {
  const apiKey = process.env.RESEND_API_KEY?.trim();
  const from = process.env.RESEND_FROM?.trim() || "Instagram <onboarding@resend.dev>";

  if (!apiKey) {
    throw new Error(getAuthError(locale, "RESEND_KEY_MISSING"));
  }

  const copy = RESET_EMAIL_COPY[locale] || RESET_EMAIL_COPY["zh-CN"];
  const year = new Date().getFullYear();

  const html = buildVerificationEmailHtml(code, to, locale)
    .replace(`<title>${(EMAIL_COPY[locale] || EMAIL_COPY["zh-CN"]).title}</title>`, `<title>${copy.title}</title>`)
    .replace((EMAIL_COPY[locale] || EMAIL_COPY["zh-CN"]).heading, copy.heading)
    .replace((EMAIL_COPY[locale] || EMAIL_COPY["zh-CN"]).intro(to), copy.intro(to))
    .replace((EMAIL_COPY[locale] || EMAIL_COPY["zh-CN"]).expiry, copy.expiry)
    .replace((EMAIL_COPY[locale] || EMAIL_COPY["zh-CN"]).ignore, copy.ignore)
    .replace((EMAIL_COPY[locale] || EMAIL_COPY["zh-CN"]).footer(year), copy.footer(year));

  const res = await fetch(RESEND_API_URL, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from,
      to: [to],
      subject: copy.subject(code),
      html,
    }),
  });

  if (!res.ok) {
    const errData = await res.json().catch(() => ({}));
    const msg =
      typeof errData?.message === "string"
        ? errData.message
        : getAuthError(locale, "EMAIL_SEND_FAILED");
    throw new Error(msg);
  }

  return res.json();
}
