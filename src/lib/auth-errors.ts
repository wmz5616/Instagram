import type { Locale } from "@/i18n/types";

export type AuthErrorKey =
  | "INVALID_EMAIL"
  | "EMAIL_ALREADY_REGISTERED"
  | "USERNAME_TAKEN"
  | "ACCOUNT_NOT_FOUND"
  | "INVALID_CREDENTIALS"
  | "RATE_LIMITED"
  | "INVALID_CODE_FORMAT"
  | "CODE_INVALID_OR_EXPIRED"
  | "IDENTIFIER_REQUIRED"
  | "FULL_NAME_REQUIRED"
  | "USERNAME_TOO_SHORT"
  | "USERNAME_INVALID"
  | "PASSWORD_TOO_SHORT"
  | "PASSWORD_TOO_LONG"
  | "EMAIL_SEND_FAILED"
  | "RESEND_KEY_MISSING"
  | "REGISTRATION_FAILED"
  | "LOGIN_FAILED"
  | "RESET_FAILED"
  | "UNAUTHORIZED"
  | "INVALID_CURRENT_PASSWORD"
  | "CHANGE_PASSWORD_FAILED";

const AUTH_ERRORS: Record<Locale, Record<AuthErrorKey, string>> = {
  "zh-CN": {
    INVALID_EMAIL: "请输入有效的电子邮箱地址",
    EMAIL_ALREADY_REGISTERED: "该邮箱已被其他账户注册",
    USERNAME_TAKEN: "该用户名不可用，请换一个重试",
    ACCOUNT_NOT_FOUND: "未找到对应的账户，请检查邮箱或用户名",
    INVALID_CREDENTIALS: "用户名、邮箱或密码不正确，请重试",
    RATE_LIMITED: "发送过于频繁，请 {seconds} 秒后再试",
    INVALID_CODE_FORMAT: "请输入 6 位邮箱验证码",
    CODE_INVALID_OR_EXPIRED: "验证码无效或已过期，请重新获取",
    IDENTIFIER_REQUIRED: "请输入电子邮箱或用户名",
    FULL_NAME_REQUIRED: "请输入全名",
    USERNAME_TOO_SHORT: "用户名至少需要 3 个字符",
    USERNAME_INVALID: "用户名只能包含字母、数字、句点(.)和下划线(_)",
    PASSWORD_TOO_SHORT: "密码至少需要 6 位",
    PASSWORD_TOO_LONG: "密码最多 72 位",
    EMAIL_SEND_FAILED: "验证码邮件发送失败，请稍后重试",
    RESEND_KEY_MISSING: "未配置邮件服务密钥 (RESEND_API_KEY)",
    REGISTRATION_FAILED: "注册失败，请稍后重试",
    LOGIN_FAILED: "登录失败，请稍后重试",
    RESET_FAILED: "重置密码失败，请稍后重试",
    UNAUTHORIZED: "请先登录",
    INVALID_CURRENT_PASSWORD: "当前密码不正确",
    CHANGE_PASSWORD_FAILED: "修改密码失败，请稍后重试",
  },
  "zh-TW": {
    INVALID_EMAIL: "請輸入有效的電子郵件地址",
    EMAIL_ALREADY_REGISTERED: "此電子郵件已被其他帳號註冊",
    USERNAME_TAKEN: "此用戶名稱無法使用，請換一個再試",
    ACCOUNT_NOT_FOUND: "找不到對應的帳號，請檢查電子郵件或用戶名稱",
    INVALID_CREDENTIALS: "用戶名稱、電子郵件或密碼不正確，請再試一次",
    RATE_LIMITED: "傳送過於頻繁，請於 {seconds} 秒後再試",
    INVALID_CODE_FORMAT: "請輸入 6 位數電子郵件驗證碼",
    CODE_INVALID_OR_EXPIRED: "驗證碼無效或已過期，請重新取得",
    IDENTIFIER_REQUIRED: "請輸入電子郵件或用戶名稱",
    FULL_NAME_REQUIRED: "請輸入全名",
    USERNAME_TOO_SHORT: "用戶名稱至少需要 3 個字元",
    USERNAME_INVALID: "用戶名稱只能包含字母、數字、句點(.)與底線(_)",
    PASSWORD_TOO_SHORT: "密碼至少需要 6 個字元",
    PASSWORD_TOO_LONG: "密碼最多 72 個字元",
    EMAIL_SEND_FAILED: "驗證碼郵件傳送失敗，請稍後再試",
    RESEND_KEY_MISSING: "尚未設定郵件服務金鑰 (RESEND_API_KEY)",
    REGISTRATION_FAILED: "註冊失敗，請稍後再試",
    LOGIN_FAILED: "登入失敗，請稍後再試",
    RESET_FAILED: "重設密碼失敗，請稍後再試",
    UNAUTHORIZED: "請先登入",
    INVALID_CURRENT_PASSWORD: "目前密碼不正確",
    CHANGE_PASSWORD_FAILED: "變更密碼失敗，請稍後再試",
  },
  en: {
    INVALID_EMAIL: "Please enter a valid email address",
    EMAIL_ALREADY_REGISTERED: "Another account is using this email.",
    USERNAME_TAKEN: "This username isn't available. Please try another.",
    ACCOUNT_NOT_FOUND: "No account found. Please check your email or username.",
    INVALID_CREDENTIALS: "Sorry, your username or password was incorrect.",
    RATE_LIMITED: "Too many requests. Please wait {seconds}s and try again.",
    INVALID_CODE_FORMAT: "Please enter the 6-digit verification code",
    CODE_INVALID_OR_EXPIRED: "Verification code is invalid or expired. Please request a new one.",
    IDENTIFIER_REQUIRED: "Please enter your email or username",
    FULL_NAME_REQUIRED: "Full name is required",
    USERNAME_TOO_SHORT: "Username must be at least 3 characters",
    USERNAME_INVALID: "Username can only contain letters, numbers, periods and underscores",
    PASSWORD_TOO_SHORT: "Password must be at least 6 characters",
    PASSWORD_TOO_LONG: "Password must be at most 72 characters",
    EMAIL_SEND_FAILED: "Failed to send verification email. Please try again.",
    RESEND_KEY_MISSING: "Email service key (RESEND_API_KEY) is not configured.",
    REGISTRATION_FAILED: "Registration failed. Please try again.",
    LOGIN_FAILED: "Login failed. Please try again.",
    RESET_FAILED: "Password reset failed. Please try again.",
    UNAUTHORIZED: "Please log in first.",
    INVALID_CURRENT_PASSWORD: "Current password is incorrect.",
    CHANGE_PASSWORD_FAILED: "Failed to change password. Please try again.",
  },
  ja: {
    INVALID_EMAIL: "有効なメールアドレスを入力してください",
    EMAIL_ALREADY_REGISTERED: "このメールアドレスはすでに他のアカウントで使用されています",
    USERNAME_TAKEN: "このユーザーネームは使用できません。別のものを入力してください",
    ACCOUNT_NOT_FOUND: "アカウントが見つかりません。メールアドレスまたはユーザーネームを確認してください",
    INVALID_CREDENTIALS: "ユーザーネームまたはパスワードが正しくありません",
    RATE_LIMITED: "送信回数が多すぎます。{seconds}秒後にもう一度お試しください",
    INVALID_CODE_FORMAT: "6桁の認証コードを入力してください",
    CODE_INVALID_OR_EXPIRED: "認証コードが無効か期限切れです。もう一度取得してください",
    IDENTIFIER_REQUIRED: "メールアドレスまたはユーザーネームを入力してください",
    FULL_NAME_REQUIRED: "フルネームを入力してください",
    USERNAME_TOO_SHORT: "ユーザーネームは3文字以上で入力してください",
    USERNAME_INVALID: "ユーザーネームは英数字、ピリオド(.)、アンダースコア(_)のみ使用できます",
    PASSWORD_TOO_SHORT: "パスワードは6文字以上で入力してください",
    PASSWORD_TOO_LONG: "パスワードは72文字以内で入力してください",
    EMAIL_SEND_FAILED: "認証メールの送信に失敗しました。しばらくしてからお試しください",
    RESEND_KEY_MISSING: "メールサービスキー (RESEND_API_KEY) が設定されていません",
    REGISTRATION_FAILED: "登録に失敗しました。もう一度お試しください",
    LOGIN_FAILED: "ログインに失敗しました。もう一度お試しください",
    RESET_FAILED: "パスワードのリセットに失敗しました。もう一度お試しください",
    UNAUTHORIZED: "先にログインしてください",
    INVALID_CURRENT_PASSWORD: "現在のパスワードが正しくありません",
    CHANGE_PASSWORD_FAILED: "パスワードの変更に失敗しました。もう一度お試しください",
  },
  ko: {
    INVALID_EMAIL: "유효한 이메일 주소를 입력해 주세요",
    EMAIL_ALREADY_REGISTERED: "이미 다른 계정에서 사용 중인 이메일입니다",
    USERNAME_TAKEN: "사용할 수 없는 사용자 이름입니다. 다른 이름을 입력해 주세요",
    ACCOUNT_NOT_FOUND: "계정을 찾을 수 없습니다. 이메일 주소 또는 사용자 이름을 확인해 주세요",
    INVALID_CREDENTIALS: "사용자 이름 또는 비밀번호가 올바르지 않습니다",
    RATE_LIMITED: "요청이 너무 많습니다. {seconds}초 후에 다시 시도해 주세요",
    INVALID_CODE_FORMAT: "6자리 이메일 인증 코드를 입력해 주세요",
    CODE_INVALID_OR_EXPIRED: "인증 코드가 유효하지 않거나 만료되었습니다. 다시 받아 주세요",
    IDENTIFIER_REQUIRED: "이메일 주소 또는 사용자 이름을 입력해 주세요",
    FULL_NAME_REQUIRED: "성명을 입력해 주세요",
    USERNAME_TOO_SHORT: "사용자 이름은 최소 3자 이상이어야 합니다",
    USERNAME_INVALID: "사용자 이름에는 영문자, 숫자, 마침표(.) 및 밑줄(_)만 사용할 수 있습니다",
    PASSWORD_TOO_SHORT: "비밀번호는 최소 6자 이상이어야 합니다",
    PASSWORD_TOO_LONG: "비밀번호는 최대 72자까지 입력할 수 있습니다",
    EMAIL_SEND_FAILED: "인증 이메일 전송에 실패했습니다. 잠시 후 다시 시도해 주세요",
    RESEND_KEY_MISSING: "이메일 서비스 키(RESEND_API_KEY)가 설정되지 않았습니다",
    REGISTRATION_FAILED: "가입에 실패했습니다. 다시 시도해 주세요",
    LOGIN_FAILED: "로그인에 실패했습니다. 다시 시도해 주세요",
    RESET_FAILED: "비밀번호 재설정에 실패했습니다. 다시 시도해 주세요",
    UNAUTHORIZED: "먼저 로그인해 주세요",
    INVALID_CURRENT_PASSWORD: "현재 비밀번호가 올바르지 않습니다",
    CHANGE_PASSWORD_FAILED: "비밀번호 변경에 실패했습니다. 다시 시도해 주세요",
  },
};

export function normalizeLocale(input: unknown): Locale {
  if (
    input === "zh-CN" ||
    input === "zh-TW" ||
    input === "en" ||
    input === "ja" ||
    input === "ko"
  ) {
    return input;
  }
  return "zh-CN";
}

export function getAuthError(
  locale: Locale,
  key: AuthErrorKey,
  params?: Record<string, string | number>
): string {
  const dict = AUTH_ERRORS[locale] || AUTH_ERRORS["zh-CN"];
  let msg = dict[key] || AUTH_ERRORS["zh-CN"][key];
  if (params) {
    for (const [k, v] of Object.entries(params)) {
      msg = msg.replace(`{${k}}`, String(v));
    }
  }
  return msg;
}
