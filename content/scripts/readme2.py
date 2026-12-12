import json, sys
db = json.load(open(sys.argv[1]))
EX = {e["id"]: e["name"] for e in db["exercises"]}
MOB = {m["id"]: m for m in db["mobility_blocks"]}
PRI = {m["id"]: m for m in db["technique_primers"]}
BON = {b["id"]: b for b in db["bonus_blocks"]}
LIFT = {"snatch": "snatch", "clean_and_jerk": "C&J", "clean": "clean", "jerk": "jerk",
        "front_squat": "front squat", "back_squat": "back squat"}
L = []; a = L.append

def grp(g):
    s = f"{g['sets']} x {g['reps']}"
    i = g.get("intensity")
    if i: s += f" @ {round(i['value']*100)}%" + (" of day's top single" if g.get("of_day_max") else f" {LIFT[i['of']]}")
    if g.get("target"): s += f" ({g['target']})"
    return s

def groups(gs): return ", ".join(grp(g) for g in gs) if gs else "rest"

def pres(e):
    name = EX[e["exercise_id"]]
    head = f"**{name}**"
    tail = []
    if e.get("intensity") and e["intensity"]["type"] not in ("rir",):
        it = e["intensity"]
        tail.append(it.get("description", it["type"]))
    elif e.get("intensity"):
        tail.append(f"{e['intensity']['value']} reps in reserve")
    if e.get("rest_sec"): tail.append(f"rest {e['rest_sec']//60}:{e['rest_sec']%60:02d}")
    if e.get("notes"): tail.append(e["notes"])
    out = []
    if "sets" in e:
        out.append(f"  - {head}: {groups(e['sets'])}" + (f". {'. '.join(tail)}" if tail else ""))
    else:
        out.append(f"  - {head}" + (f" ({'. '.join(tail)})" if tail else ""))
        for w, gs in e["by_week"].items():
            out.append(f"    - Week {w}: {groups(gs)}")
    return out

m = db["meta"]
a("# Olympic weightlifting workout database (intermediate)\n")
a(f"Companion to `workouts.json` (schema v{db['schema_version']}, content {db['content_version']}, generated {db['generated']}). The earlier general-strength version is kept in `archive/strength-v1/`.\n")
a("## Assumptions\n")
a("- " + m["discipline"])
for x in m["assumptions"]: a("- " + x)
a("\n## Session template (60 min)\n")
a("| Block | Minutes |\n|---|---|")
for b in m["session_template"]: a(f"| {b['block'].replace('_',' ').capitalize()} | {b['minutes']} |")
a("\nEvery barbell lift starts with work-up sets from the empty bar (3-6 jumps, singles or doubles past ~60%).\n")
a("**Notation:** `1+1` is a complex (clean + jerk); `2+1` is 2 cleans then 1 jerk. Percentages are of your best in the named lift.\n")
a("## Programs\n")
a("| Program | Days/week | Cycle | Loading | Use it for |\n|---|---|---|---|---|")
use = {"p_oly_1x_week": ("Percentages", "Default: 1 session a week next to CrossFit, alternating snatch / C&J"),
       "p_oly_4day_block": ("Percentages", "Weeks with 4 sessions; built around your sample C&J day"),
       "p_catalyst_starter": ("By feel", "Weeks you'd rather not count percentages; returning after a break"),
       "p_pendlay_ab": ("By feel, 7-8/10 good", "3-day weeks; lots of technique reps"),
       "p_chinese_peak": ("Percentages, very heavy", "Peaking for a max test, occasionally")}
for p in db["programs"]:
    a(f"| {p['name']} | {p['days_per_week']} | {p['cycle_weeks']} weeks | {use[p['id']][0]} | {use[p['id']][1]} |")
r = db["suggested_rotation"]
a(f"\n**Suggested rotation:** {r['description']} {r['test_frequency']}\n")
for p in db["programs"]:
    a(f"### {p['name']}\n")
    a(f"By {p['author']}. {p['summary']}" + (f" {p['level_note']}" if p.get("level_note") else "") + "\n")
    if p.get("required_maxes"): a("Needs your maxes for: " + ", ".join(LIFT[x] for x in p["required_maxes"]) + ".\n")
    if p.get("week_plan"):
        WT = {x["id"]: x["title"] for x in db["workouts"]}
        a("| Week | Session | Phase |\n|---|---|---|")
        for x in p["week_plan"]: a(f"| {x['week']} | {WT[x['workout_id']]} | {x['phase']} |")
        a("")
    a("**Progression:**")
    for x in p["progression"]: a(f"- {x}")
    a(f"- Deload: {p['deload']}")
    if p.get("fatigue_rule"): a(f"- After CrossFit: {p['fatigue_rule']}")
    for x in p.get("adaptations", []): a(f"- Adaptation: {x}")
    for x in p.get("design_basis", []): a(f"- Basis: {x}")
    a("\nSources: " + ", ".join(p["sources"]) + "\n")
    for wid in p["workout_ids"]:
        w = next(x for x in db["workouts"] if x["id"] == wid)
        a(f"#### {w['title']} ({w['estimated_minutes']} min)\n")
        for b in w["blocks"]:
            t = b["type"]
            if t == "warmup": a(f"- **Warmup ({b['minutes']} min):** easy cardio, leg swings, lunge with twist, inchworms")
            elif t == "mobility":
                mb = MOB[b["ref"]]
                a(f"- **Mobility ({b['minutes']} min), {mb['name'].lower()}:** " + "; ".join(f"{EX[i['exercise_id']]} {i['dose']}" for i in mb["items"]))
            elif t == "technique_primer":
                pr = PRI[b["ref"]]
                a(f"- **Technique primer ({b['minutes']} min), {pr['name'].lower()}:** " + "; ".join(f"{EX[i['exercise_id']]} {i['dose']}" for i in pr["items"]))
            elif t == "cooldown": a(f"- **Cooldown ({b['minutes']} min)**")
            else:
                a(f"- **{t.replace('_',' ').capitalize()} ({b['minutes']} min):**")
                for e in b["exercises"]: L.extend(pres(e))
        a("- **Bonus (optional):** " + " or ".join(f"{BON[x]['name']} ({BON[x]['minutes']} min)" for x in w["bonus_options"]))
        a(f"- **Challenge:** {w['challenge']['description']}")
        if w.get("notes"): a(f"- **Notes:** {w['notes']}")
        a("")
a("## Bonus blocks\n")
for b in db["bonus_blocks"]:
    parts = []
    for e in b["items"]:
        s = f"{EX[e['exercise_id']]} {groups(e['sets'])}"
        if e.get("notes"): s += f" ({e['notes']})"
        parts.append(s)
    a(f"- **{b['name']}** ({b['minutes']} min, {b['goal']}): " + "; ".join(parts))
a("\n## Challenge types for the app\n")
for c in db["challenges"]: a(f"- **{c['name']}:** {c['rule']}")
g = db["guidelines"]
a("\n## Training guidelines used\n")
a("Prilepin's chart (reps per session on the classic lifts):\n")
a("| % of max | Reps/set | Optimal total | Range |\n|---|---|---|---|")
for row in g["prilepin_chart"]: a(f"| {row['pct']} | {row['reps_per_set']} | {row['optimal_total']} | {row['range']} |")
a(f"\n{g['prilepin_note']}\n")
a("- Rest: 2:30-3:00 for singles at 90% or more, 1:30-2:00 for 70-85% work, 2-3 min for squats and pulls, 60-90 s for accessories.")
a(f"- Order: {g['session_order']}")
a(f"- Misses: {g['miss_rule']}")
a("- Ratios: snatch is 78-83% of C&J; back squat 125-135% of clean; front squat 130-135% of C&J; power lifts 87-90% of the full lift; pulls 90-110% of the lift.")
a(f"- Missing maxes: {g['estimating_missing_maxes']}")
a("\nSources: " + ", ".join(g["sources"]))
a("\n## Known gaps\n")
a("- Most named Olympic programs (Takano, Torokhtiy, Juggernaut, Catalyst's paid cycles, StrengthLog) keep full weekly sheets behind paywalls or unreadable spreadsheets, so only fully visible programs were encoded.")
a("- The Chinese-style block's weeks 2-4 and the clean & jerk primer are app designs, marked as such in the JSON.")
a("- Programs 2 and 3 load by feel; the app should log weights so it can suggest next-session loads.")
open(sys.argv[2], "w").write("\n".join(L) + "\n")
