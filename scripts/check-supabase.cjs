const fs = require("node:fs");
const { createClient } = require("@supabase/supabase-js");

if (fs.existsSync(".env.local")) {
  for (const line of fs.readFileSync(".env.local", "utf8").split(/\r?\n/)) {
    const match = line.match(/^([^#=]+)=(.*)$/);
    if (match && !process.env[match[1]]) {
      process.env[match[1]] = match[2].replace(/^['"]|['"]$/g, "");
    }
  }
}

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceRole = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!url || !serviceRole) {
  console.error("Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY.");
  process.exit(1);
}

const supabase = createClient(url, serviceRole, {
  auth: {
    persistSession: false,
    autoRefreshToken: false,
  },
});

supabase
  .from("events")
  .select("id,code,title")
  .limit(1)
  .then(({ data, error }) => {
    if (error) {
      console.error(error.message);
      process.exit(1);
    }

    console.log(JSON.stringify({ ok: true, count: data.length, sample: data[0] || null }, null, 2));
  });
