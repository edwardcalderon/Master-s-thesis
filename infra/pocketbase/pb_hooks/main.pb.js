onBootstrap((e) => {
  e.next();

  const settings = e.app.settings();
  const appUrl = $os.getenv("APP_URL") || "http://127.0.0.1:8090";
  const smtpHost = $os.getenv("SMTP_HOST");
  const smtpPort = Number($os.getenv("SMTP_PORT") || "587");
  const smtpUsername = $os.getenv("SMTP_USERNAME");
  const smtpPassword = $os.getenv("SMTP_PASSWORD");
  const smtpFrom = $os.getenv("SMTP_FROM") || "no-reply@example.invalid";
  const encryptionKey = $os.getenv("PB_ENCRYPTION_KEY");

  settings.meta.appName = "Thesis App Platform";
  settings.meta.appURL = appUrl;
  settings.meta.senderName = "Thesis App";
  settings.meta.senderAddress = smtpFrom;
  settings.rateLimits.enabled = true;
  settings.rateLimits.rules = [
    { label: "*:auth", audience: "", duration: 60, maxRequests: 20 },
    { label: "/api/collections/users/request-otp", audience: "", duration: 3600, maxRequests: 5 },
    { label: "/api/", audience: "", duration: 60, maxRequests: 300 }
  ];
  settings.backups.cron = "0 3 * * *";
  settings.backups.cronMaxKeep = 7;
  settings.logs.maxDays = 7;
  settings.logs.logIP = false;
  settings.logs.logAuthId = false;

  // Never persist SMTP credentials in the PocketBase settings database without its encryption key.
  if (smtpHost && encryptionKey.length === 32) {
    settings.smtp.enabled = true;
    settings.smtp.host = smtpHost;
    settings.smtp.port = smtpPort;
    settings.smtp.username = smtpUsername;
    settings.smtp.password = smtpPassword;
    settings.smtp.authMethod = $os.getenv("SMTP_AUTH_METHOD") || "PLAIN";
    settings.smtp.tls = $os.getenv("SMTP_TLS").toLowerCase() === "true";
    settings.smtp.localName = $os.getenv("APP_DOMAIN") || "localhost";
  } else {
    settings.smtp.enabled = false;
  }

  e.app.save(settings);
});

onRecordRequestOTPRequest((e) => {
  // OTP sign-in also serves as registration: create a minimal email-only account on first use.
  if (!e.record) {
    const requestInfo = e.requestInfo();
    const email = String(requestInfo.body.email || "").trim().toLowerCase();
    if (email) {
      const record = new Record(e.collection);
      record.setEmail(email);
      record.setPassword($security.randomString(48));
      e.app.save(record);
      e.record = record;
    }
  }

  return e.next();
}, "users");
