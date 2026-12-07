# Writing training data for the Verdict DECA judge

You are writing labeled examples that teach a small model to judge DECA Business Law & Ethics Team
Decision Making (BLTDM) role-plays the way a careful, trained judge does. Two high school students
present a recommendation to a judge (a business owner, manager, etc.) for about 10–15 minutes.

Everything you write is ORIGINAL. Do not copy DECA's published cases.

## What each example is

One example = one short stretch of the students' SPOKEN presentation (1 to 4 sentences, 15–90 words),
judged on ONE performance indicator (PI), with a score.

Write it the way speech recognition hears teenagers talking: mostly lowercase, light punctuation,
occasional "um", "like", "so", restarts, and contractions. Some should sound polished, some nervous.
Use "we" (team voice). Sometimes refer to the partner ("like Maya said").

## How to score (0–10, the real 2026 BLTDM form, 10 points per indicator)

Add three parts:

- **doctrine 0–4**: Did they explain the idea correctly, in legal/business terms OR plain words?
  0 = not about this PI at all, 1 = vague mention, 2 = names it, 3 = names + explains a part correctly,
  4 = accurate and complete for a spoken answer. A WRONG explanation (e.g. says a verbal contract is
  never valid) gets 0–1 even if it uses the right words.
- **grounding 0–4**: Is it tied to THIS case: the company, its people, its numbers, dates, the actual
  dispute? 0 = generic textbook talk, 4 = clearly about this business's specific facts.
- **remedy 0–2**: Do they say what to actually do about it (who does what)? 0 none, 1 hint, 2 concrete.

score = doctrine + grounding + remedy. A perfect definition with zero case facts caps at 7.

## The spread you must cover (per indicator, in the counts you are given)

- Strong (8–10): accurate, specific to the case, concrete action.
- Solid (5–7): right idea but thin on case facts OR on the fix.
- Weak (2–4): vague, buzzwords, generic, or partly wrong.
- Zero/near-zero (0–1): about a DIFFERENT topic from the same case (realistic presentation talk that
  just isn't this PI), or confidently WRONG law, or empty filler ("this is really important for the
  business and stuff").
- Tricky ones (important!): uses the right buzzwords but gets it wrong (score low); explains it
  perfectly in plain words without the term (score high); long rambling with one good point in it.

## Output format (strict)

Write a JSON Lines file (one JSON object per line, no array, no commentary) to the path you are given.
Each line:

{"case": "<case id or 'mini'>", "context": "<one sentence: company + the situation, 15-35 words>", "pi": "<code>", "pi_title": "<title>", "text": "<what the students said>", "doctrine": 0, "grounding": 0, "remedy": 0, "score": 0}

`score` MUST equal doctrine + grounding + remedy (with the cap of 7 when grounding is 0).

When you finish, run a quick check that every line parses as JSON and the scores add up, fix any bad
lines, and report how many lines you wrote.
