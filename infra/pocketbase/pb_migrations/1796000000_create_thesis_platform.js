migrate((app) => {
  // PocketBase creates the standard users auth collection on a new installation.
  const users = app.findCollectionByNameOrId("users");
  users.passwordAuth = { enabled: false, identityFields: ["email"] };
  users.otp = {
    enabled: true,
    duration: 300,
    length: 8,
    emailTemplate: {
      subject: "Your Thesis App sign-in code",
      body: "<p>Use this one-time code to access the Thesis App dashboard:</p><p><strong>{OTP}</strong></p><p>This code expires in five minutes. If you did not request it, ignore this email.</p>"
    }
  };
  users.authToken.duration = 3600;
  users.createRule = null;
  app.save(users);

  const usersCollection = app.findCollectionByNameOrId("users");
  const appRecords = new Collection({
    type: "base",
    name: "app_records",
    listRule: "owner = @request.auth.id",
    viewRule: "owner = @request.auth.id",
    createRule: "@request.auth.id != '' && owner = @request.auth.id",
    updateRule: "owner = @request.auth.id && (@request.body.owner:isset = false || @request.body.owner = @request.auth.id)",
    deleteRule: "owner = @request.auth.id",
    fields: [
      { type: "text", name: "app", required: true, max: 80 },
      { type: "text", name: "record_type", required: true, max: 80 },
      { type: "text", name: "record_key", required: true, max: 160 },
      { type: "json", name: "payload", required: true },
      {
        type: "relation",
        name: "owner",
        required: true,
        maxSelect: 1,
        collectionId: usersCollection.id,
        cascadeDelete: true
      }
    ],
    indexes: [
      "CREATE INDEX idx_app_records_owner_app ON app_records (owner, app)",
      "CREATE UNIQUE INDEX idx_app_records_owner_app_type_key ON app_records (owner, app, record_type, record_key)"
    ]
  });
  app.save(appRecords);
}, (app) => {
  try {
    app.delete(app.findCollectionByNameOrId("app_records"));
  } catch (_) {}

  try {
    const users = app.findCollectionByNameOrId("users");
    users.passwordAuth = { enabled: true, identityFields: ["email"] };
    users.otp.enabled = false;
    users.authToken.duration = 432000;
    users.createRule = "";
    app.save(users);
  } catch (_) {}
});
