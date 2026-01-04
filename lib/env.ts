const required = (key: string) => {
  const value = process.env[key];
  if (!value) {
    if (process.env.NODE_ENV === "test") {
      return `test-${key.toLowerCase()}`;
    }
    throw new Error(`Missing env var: ${key}`);
  }
  return value;
};

export const env = {
  supabaseUrl: required("SUPABASE_URL"),
  supabaseAnonKey: required("SUPABASE_ANON_KEY"),
  supabaseServiceRoleKey: required("SUPABASE_SERVICE_ROLE_KEY"),
  supabaseJwtSecret: required("SUPABASE_JWT_SECRET"),
  rateLimitSalt: required("RATE_LIMIT_SALT"),
  siteUrl: process.env.SITE_URL || "http://localhost:3000",
  storageBucket: process.env.STORAGE_BUCKET || "nominations",
};
