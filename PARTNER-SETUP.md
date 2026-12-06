# Playing with your partner from anywhere

Team mode already works between two tabs on one computer. Practising from two homes takes two free accounts and about 15 minutes.

## 1. Supabase (passes messages between you and your partner)

1. Make a free account at supabase.com and create a new project. Any name and region work.
2. In the project, open **Project Settings → API**.
3. Copy two values: the **Project URL** and the **anon public** key. Newer dashboards call it the **publishable** key.
4. Create a file called `.env.local` in the `web` folder:

   ```
   NEXT_PUBLIC_SUPABASE_URL=paste-the-project-url
   NEXT_PUBLIC_SUPABASE_ANON_KEY=paste-the-anon-key
   ```

5. Restart the dev server. The team card should now say "Connected" where it used to say "This computer only".

You don't need tables or setup in Supabase: the app only uses Realtime broadcast and presence, which are on by default. Nothing is stored there. Messages pass through and are gone.

## 2. Vercel (puts the app online so your partner can open it)

1. Push the `web` folder to a GitHub repo, then import that repo at vercel.com.
2. Before deploying, add the same two variables under **Settings → Environment Variables**.
3. Deploy. You'll get a link like `your-app.vercel.app`.

## Using it

- One of you opens **Invite partner** in the header, clicks **Make a team**, and sends the **invite link**, or just reads out the 5-letter code.
- The other opens the link, or types the code in the same card.
- From then on you share the case, the split and the prep clock, and you each see the other's notes.
- In the Courtroom, either of you presses **Start presenting with…**. Both screens jump to the table on the same clock. Each mic writes down its own person.
- In the same room? Sit apart or wear headphones so one mic doesn't pick up both of you. **Mute judge** keeps the judge quiet, and the questions still show on screen.
