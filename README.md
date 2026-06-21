# Deploy "Werewolf, Who Is It?" to Fly.io

This folder is everything Fly.io needs. `index.html` is the game; `Dockerfile` serves it with nginx; `fly.toml` is the Fly config.

## One-time setup

1. **Install the Fly CLI** (`flyctl`):
   - macOS: `brew install flyctl`
   - or: `curl -L https://fly.io/install.sh | sh`
2. **Make an account / log in:**
   - `fly auth signup`  (first time)  — or —  `fly auth login`

## Deploy (run from inside this folder)

```bash
cd werewolf-fly
fly launch
```

`fly launch` will:
- detect the `Dockerfile` and `fly.toml`
- ask you to confirm an **app name** (must be globally unique — if `werewolf-whos-it` is taken, pick another, e.g. `werewolf-tatsu`)
- ask for a **region** (Tokyo `nrt` is preset; press enter to keep)
- when it asks "**Would you like to deploy now?**" → say **Yes**

That's it. Fly prints your live URL, e.g. `https://werewolf-tatsu.fly.dev`.

### Re-deploying after edits
If you change `index.html` later:

```bash
fly deploy
```

## After it's live
- Open the URL, click **Create a room**, share the **🔗 Copy invite link** button — it now produces a real link like `https://your-app.fly.dev/?r=ABCD` that drops friends straight into your room.
- The host's browser tab still needs to stay open during a game (it's the connection hub). Fly only serves the page; gameplay is peer-to-peer.

## Notes
- The machine auto-sleeps when idle and cold-starts on the next visit (a second or two). That's fine — only the initial page load touches Fly; the game itself runs P2P between players.
- Cost: this fits comfortably in Fly's small/free-tier shared-cpu allowance.
