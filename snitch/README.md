# Snitch

A party game for 4 to 8 people. Live at https://ezekielb8.github.io/snitch/

- `index.html`, `app.js`, `style.css`: the online game. Each phone polls for changes about once a second.
- `schema.sql`: tables, rules and dares. It runs in the Supabase project "Snitch party game".
- `config.js`: the project's address and its public key.
- `one-phone.html`: pass-the-phone version, no internet needed once it's open.

To add dares, insert rows into `snitch.dares` with pack `clean` or `spicy`. `{x}` becomes another player's name. Keep at least 24 per pack.
