// App-wide settings for the published app.
window.BT_CONFIG = {
  // NKJV for everyone: put YOUR API.Bible key here, only if your API.Bible plan/licence allows use in a public app.
  // Leave empty and users can still paste their own key in ☰ → Version.
  apiBibleKey: '',

  // Accounts (username + password) and saved progress. From Supabase → Project Settings → API:
  // "Project URL" and the "anon public" key. The anon key is meant to be public; Row Level Security
  // (supabase/setup.sql) is what keeps each account's data private. Leave empty to turn sign-in off.
  supabaseUrl: 'https://mewjhpqyudqlxmtxgdhb.supabase.co',
  supabaseAnonKey: 'sb_publishable_L3VShOkJblJkuErT6tpvfw_TjTL1f6h',   // the project's publishable key

  // Usernames are turned into a private login ID like "sam@writethewordapp.com" behind the scenes, because
  // Supabase logs in by email. No email is ever sent (keep "Confirm email" OFF in Supabase).
  // Changing this later would lock everyone out, so set it once.
  usernameDomain: 'writethewordapp.com',
};
