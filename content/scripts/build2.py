"""Olympic weightlifting workout database v2 -> workouts.json"""
import json, sys
OUT = sys.argv[1]

def ex(id, name, cat, muscles, equip, ref=None):
    d = {"id": id, "name": name, "category": cat, "primary_muscles": muscles, "equipment": equip}
    if ref: d["default_pct_reference"] = ref
    return d

BB = ["barbell", "bumper_plates", "platform"]
EXERCISES = [
    # classic lifts & variations
    ex("snatch", "Snatch", "classic", ["full_body"], BB, "snatch"),
    ex("clean_and_jerk", "Clean & Jerk", "classic", ["full_body"], BB, "clean_and_jerk"),
    ex("clean", "Clean", "classic_variation", ["full_body"], BB, "clean"),
    ex("split_jerk", "Split Jerk", "classic_variation", ["legs", "shoulders"], BB + ["rack"], "jerk"),
    ex("power_snatch", "Power Snatch", "classic_variation", ["full_body"], BB, "snatch"),
    ex("hang_snatch_knee", "Hang Snatch (from knee)", "classic_variation", ["full_body"], BB, "snatch"),
    ex("hang_snatch_hip", "Hang Snatch (from hip)", "classic_variation", ["full_body"], BB, "snatch"),
    ex("hang_power_snatch", "Hang Power Snatch", "classic_variation", ["full_body"], BB, "snatch"),
    ex("power_clean", "Power Clean", "classic_variation", ["full_body"], BB, "clean"),
    ex("hang_clean_knee", "Hang Clean (from knee)", "classic_variation", ["full_body"], BB, "clean"),
    ex("hang_clean_hip", "Hang Clean (from hip)", "classic_variation", ["full_body"], BB, "clean"),
    ex("hang_power_clean", "Hang Power Clean", "classic_variation", ["full_body"], BB, "clean"),
    ex("power_jerk", "Power Jerk", "classic_variation", ["legs", "shoulders"], BB + ["rack"], "jerk"),
    ex("snatch_balance", "Snatch Balance", "classic_variation", ["legs", "shoulders"], BB + ["rack"], "snatch"),
    # pulls
    ex("snatch_pull", "Snatch Pull", "pull", ["posterior_chain", "traps"], BB, "snatch"),
    ex("clean_pull", "Clean Pull", "pull", ["posterior_chain", "traps"], BB, "clean"),
    ex("snatch_high_pull", "Snatch High Pull", "pull", ["posterior_chain", "traps"], BB, "snatch"),
    ex("clean_deadlift", "Clean Deadlift", "pull", ["posterior_chain"], BB, "clean"),
    # strength
    ex("back_squat", "Back Squat", "squat", ["quads", "glutes"], ["barbell", "rack"], "back_squat"),
    ex("front_squat", "Front Squat", "squat", ["quads", "upper_back"], ["barbell", "rack"], "front_squat"),
    ex("overhead_squat", "Overhead Squat", "squat", ["quads", "shoulders", "core"], ["barbell", "rack"], "snatch"),
    ex("push_press", "Push Press", "press", ["shoulders", "triceps", "legs"], ["barbell", "rack"], "jerk"),
    ex("strict_press", "Strict Press", "press", ["shoulders", "triceps"], ["barbell", "rack"]),
    ex("jerk_dip_drive", "Jerk Dip & Drive", "press", ["quads", "trunk"], ["barbell", "rack"], "jerk"),
    ex("romanian_deadlift", "Romanian Deadlift", "accessory", ["hamstrings", "glutes"], ["barbell"]),
    ex("good_morning", "Good Morning", "accessory", ["hamstrings", "spinal_erectors"], ["barbell", "rack"]),
    ex("back_extension", "Back Extension", "accessory", ["spinal_erectors", "glutes"], ["back_extension_bench"]),
    ex("ghr", "Glute-Ham Raise", "accessory", ["hamstrings"], ["ghd"]),
    ex("overhead_hold", "Overhead Hold (snatch grip, from rack)", "accessory", ["shoulders", "core"], ["barbell", "rack"], "snatch"),
    ex("pull_up", "Pull-up", "accessory", ["lats", "biceps"], ["pull_up_bar"]),
    ex("barbell_row", "Barbell Row", "accessory", ["upper_back", "lats"], ["barbell"]),
    ex("dips", "Dips", "accessory", ["triceps", "chest"], ["dip_station"]),
    ex("bulgarian_split_squat", "Bulgarian Split Squat", "accessory", ["quads", "glutes"], ["dumbbells", "bench"]),
    ex("hanging_leg_raise", "Hanging Leg Raise", "core", ["abs"], ["pull_up_bar"]),
    ex("weighted_situp", "Weighted Sit-up", "core", ["abs"], ["plate"]),
    ex("plank", "Plank", "core", ["abs"], []),
    ex("farmers_carry", "Farmer's Carry", "carry", ["grip", "traps", "core"], ["dumbbells"]),
    ex("bike_intervals", "Bike Intervals", "conditioning", ["full_body"], ["bike"]),
    ex("row_intervals", "Rower Intervals", "conditioning", ["full_body"], ["rower"]),
    # warmup / mobility
    ex("easy_cardio", "Easy cardio (bike, rower, jump rope)", "warmup", ["full_body"], []),
    ex("leg_swings", "Leg swings", "warmup", ["hips"], []),
    ex("inchworm", "Inchworm", "warmup", ["hamstrings", "shoulders"], []),
    ex("lunge_twist", "Lunge with twist", "warmup", ["hips", "t_spine"], []),
    ex("cat_cow", "Cat-cow", "mobility", ["spine"], []),
    ex("hip_90_90", "Hip 90/90 switches", "mobility", ["hips"], []),
    ex("ankle_rocks", "Half-kneeling ankle rocks", "mobility", ["ankles"], []),
    ex("goblet_squat_hold", "Goblet squat hold", "mobility", ["hips", "ankles"], ["dumbbells"]),
    ex("t_spine_opener", "T-spine opener (foam roller / bench)", "mobility", ["t_spine"], ["foam_roller"]),
    ex("lat_stretch", "Lat stretch (bench or band)", "mobility", ["lats"], ["bench"]),
    ex("front_rack_stretch", "Band front-rack elbow/wrist stretch", "mobility", ["wrists", "lats", "triceps"], ["band"]),
    ex("pvc_external_rotation", "PVC shoulder external-rotation stretch", "mobility", ["shoulders"], ["pvc"]),
    ex("pvc_pass_through", "PVC pass-throughs", "mobility", ["shoulders"], ["pvc"]),
    ex("wrist_circles", "Wrist circles and rocks", "mobility", ["wrists"], []),
    ex("band_pull_apart", "Band pull-aparts", "mobility", ["upper_back"], ["band"]),
    ex("ohs_pvc_hold", "PVC overhead squat with 5 s bottom hold", "mobility", ["hips", "shoulders", "ankles"], ["pvc"]),
    # primer drills (empty bar)
    ex("tall_high_pull", "Tall high-pull (snatch grip)", "primer", ["traps", "shoulders"], ["barbell"]),
    ex("muscle_snatch", "Muscle snatch", "primer", ["shoulders", "upper_back"], ["barbell"]),
    ex("snatch_push_press_bs", "Back squat + snatch-grip push press", "primer", ["legs", "shoulders"], ["barbell"]),
    ex("drop_snatch", "Drop snatch", "primer", ["legs", "shoulders"], ["barbell"]),
    ex("tall_snatch", "Tall snatch", "primer", ["full_body"], ["barbell"]),
    ex("tall_clean_pull", "Tall clean pull", "primer", ["traps"], ["barbell"]),
    ex("muscle_clean", "Muscle clean", "primer", ["upper_back", "elbows"], ["barbell"]),
    ex("tall_clean", "Tall clean", "primer", ["full_body"], ["barbell"]),
    ex("jerk_balance", "Jerk balance / split position drill", "primer", ["legs", "shoulders"], ["barbell"]),
]
EX = {e["id"] for e in EXERCISES}

def it(e, dose):
    assert e in EX, e
    return {"exercise_id": e, "dose": dose}

def S(reps, pct=None, of=None, **kw):
    """One set-group. reps may be '1+1' for complexes. pct as fraction of 'of' lift max."""
    d = {"reps": reps}
    if pct is not None:
        d["intensity"] = {"type": "pct_1rm", "value": pct, "of": of}
    d.update(kw)
    return d

def P(e, sets=None, rest=120, by_week=None, notes=None, intensity=None):
    """Prescription. sets: list of set-groups each {'sets': n, ...}. by_week: {week: sets}"""
    assert e in EX, e
    d = {"exercise_id": e, "rest_sec": rest}
    if sets is not None: d["sets"] = sets
    if by_week is not None: d["by_week"] = by_week
    if intensity: d["intensity"] = intensity
    if notes: d["notes"] = notes
    return d

def G(n, reps, pct=None, of=None, **kw):
    g = S(reps, pct, of, **kw); g = {"sets": n, **g}; return g

FEEL = {"type": "by_feel", "description": "Heaviest weight you can lift with consistent technique today; no more than 3 misses at one weight."}
HEAVY1 = {"type": "heavy_single", "description": "Work up to the day's heaviest good single (no more than 3 misses at one weight)."}
TECH = {"type": "technique_limited", "description": "As heavy as form stays consistent: aim for 7-8 good lifts out of 10."}

# ---------------------------------------------------------------- warmup, mobility, primers
WARMUP = {"id": "warmup_general", "name": "General warmup", "minutes": 6, "items": [
    it("easy_cardio", "3 min, build to a light sweat"),
    it("leg_swings", "10 per leg, front-back and side-side"),
    it("lunge_twist", "5 per side"),
    it("inchworm", "5 reps"),
]}
MOBILITY = {
    "mobility_snatch": {"name": "Snatch mobility (overhead, hips, ankles)", "minutes": 6, "items": [
        it("cat_cow", "6 slow reps"), it("hip_90_90", "6 switches per side"),
        it("ankle_rocks", "8 per side"), it("t_spine_opener", "2 x 30 s"),
        it("pvc_pass_through", "10 reps"), it("ohs_pvc_hold", "5 reps, 5 s hold at the bottom"),
        it("wrist_circles", "20 s each way")]},
    "mobility_clean_jerk": {"name": "Clean & jerk mobility (front rack, ankles, T-spine)", "minutes": 6, "items": [
        it("front_rack_stretch", "3 x 20 s per side"), it("pvc_external_rotation", "2 x 20 s"),
        it("goblet_squat_hold", "2 x 30 s, push knees out"), it("ankle_rocks", "8 per side"),
        it("t_spine_opener", "2 x 30 s"), it("wrist_circles", "20 s each way")]},
    "mobility_full": {"name": "Full-body Olympic mobility (both lifts)", "minutes": 6, "items": [
        it("cat_cow", "6 slow reps"), it("hip_90_90", "5 switches per side"), it("ankle_rocks", "8 per side"),
        it("t_spine_opener", "2 x 30 s"), it("front_rack_stretch", "2 x 20 s per side"),
        it("pvc_pass_through", "10 reps"), it("ohs_pvc_hold", "3 reps, 5 s hold")]},
}
PRIMERS = {
    "primer_snatch": {"name": "Snatch primer (Catalyst snatch barbell warm-up)", "minutes": 6,
        "source": "https://catalystathletics.com/video/1478/Snatch-Barbell-Warm-up/", "items": [
        it("tall_high_pull", "5 reps, empty bar"), it("muscle_snatch", "5 reps"),
        it("snatch_push_press_bs", "5 reps"), it("overhead_squat", "5 reps with the empty bar, 3 s pause"),
        it("drop_snatch", "5 reps"), it("tall_snatch", "5 reps")]},
    "primer_clean_jerk": {"name": "Clean & jerk primer", "minutes": 6,
        "source": "App design mirroring the Catalyst snatch warm-up with a clean grip (no published source).", "items": [
        it("tall_clean_pull", "5 reps, empty bar"), it("muscle_clean", "5 reps, fast elbows"),
        it("tall_clean", "5 reps"), it("jerk_balance", "5 per side"),
        it("band_pull_apart", "15 reps")]},
    "primer_both": {"name": "Combined primer (snatch + clean)", "minutes": 6,
        "source": "App design from the Catalyst warm-up drills.", "items": [
        it("tall_high_pull", "5 reps"), it("muscle_snatch", "5 reps"), it("tall_snatch", "3 reps"),
        it("muscle_clean", "5 reps"), it("tall_clean", "3 reps"), it("jerk_balance", "3 per side")]},
}
COOLDOWN = {"id": "cooldown", "name": "Cooldown", "minutes": 3, "items": [
    it("easy_cardio", "1-2 min very easy"), it("lat_stretch", "30-60 s per side (static stretching belongs after lifting)")]}
RAMP = {
    "description": "Work-up rule for every barbell lift with ramp=true: from the empty bar, go up in 3-6 jumps to the first working set, doing doubles or singles once past ~60%. Jumps get smaller as the weight gets heavier. On classic lifts these sets count as technique practice.",
    "example_to_80pct": ["bar x3", "40% x3", "55% x2", "65% x2", "72% x1", "first work set"],
}

# ---------------------------------------------------------------- bonus blocks
BONUS = {
    "bonus_jerk_strength": {"name": "Jerk strength", "minutes": 10, "goal": "jerk drive and trunk stiffness", "items": [
        P("jerk_dip_drive", [G(3, 3, 0.90, "jerk")], 90, notes="Pause 1 s at the bottom of the dip; vertical torso."),
        P("back_extension", [G(3, 12)], 60)]},
    "bonus_overhead": {"name": "Overhead stability", "minutes": 10, "goal": "receiving position for the snatch", "items": [
        P("snatch_balance", [G(3, 2, 0.70, "snatch")], 90),
        P("overhead_hold", [G(3, "5-10 s", 0.95, "snatch")], 60, notes="Hold from the rack in a quarter squat. App design dose (no published source).")]},
    "bonus_posterior": {"name": "Posterior chain", "minutes": 10, "goal": "pulling strength and back health", "items": [
        P("ghr", [G(3, "6-10")], 75, notes="App design dose."),
        P("back_extension", [G(3, 15)], 60)]},
    "bonus_core": {"name": "Core (Catalyst style)", "minutes": 8, "goal": "trunk strength", "items": [
        P("hanging_leg_raise", [G(3, 15)], 45), P("weighted_situp", [G(3, 10)], 45)]},
    "bonus_upper": {"name": "Upper back and press", "minutes": 10, "goal": "front rack and overhead support", "items": [
        P("pull_up", [G(3, "5-8")], 75), P("push_press", [G(3, 5, 0.70, "jerk")], 90)]},
    "bonus_conditioning": {"name": "Light conditioning", "minutes": 8, "goal": "work capacity without leg fatigue", "items": [
        P("row_intervals", [G(5, "30 s hard / 30 s easy")], 0, notes="Catalyst: under 5 min of hard work, twice a week max. Track total metres."),
        P("farmers_carry", [G(2, "30 m")], 60)]},
}

# ---------------------------------------------------------------- workout builder
def W(id, prog, day, title, focus, mobility, primer, main, strength, pull, acc, minutes, bonus, challenge, notes=None):
    blocks = [{"type": "warmup", "ref": "warmup_general", "minutes": 6},
              {"type": "mobility", "ref": mobility, "minutes": 6},
              {"type": "technique_primer", "ref": primer, "minutes": 6}]
    for typ, exs, m in (("classic_lift", main, minutes[0]), ("strength", strength, minutes[1]),
                        ("pull", pull, minutes[2]), ("accessory", acc, minutes[3])):
        if exs: blocks.append({"type": typ, "minutes": m, "exercises": exs})
        else: assert m == 0, (id, typ)
    blocks.append({"type": "cooldown", "ref": "cooldown", "minutes": 3})
    total = sum(b["minutes"] for b in blocks)
    assert total <= 60, (id, total)
    assert mobility in MOBILITY and primer in PRIMERS
    for b in bonus: assert b in BONUS, b
    w = {"id": id, "program_id": prog, "day_index": day, "title": title, "focus": focus,
         "level": "intermediate", "estimated_minutes": total, "blocks": blocks,
         "bonus_options": bonus, "challenge": challenge}
    if notes: w["notes"] = notes
    return w

def chal_single(lift, pct, by_week=None, desc=None):
    d = {"type": "single_at_pct", "exercise_id": lift, "pct": pct,
         "description": desc or f"Make a clean single at {int(pct*100)}% of your best."}
    if by_week: d["pct_by_week"] = by_week
    return d

PROGRAMS, WORKOUTS = [], []
def add_program(p, ws):
    p["workout_ids"] = [w["id"] for w in ws]
    PROGRAMS.append(p); WORKOUTS.extend(ws)

# ======================= Program 0: once a week, alternating snatch / C&J (ido's default) =======================
pid = "p_oly_1x_week"
# 8-week wave. Each lift is trained every 2 weeks, so each workout runs 4 times per wave:
# exposure 1 = base, 2 = build, 3 = heavy, 4 = test (heavy single, PR allowed; squats and pulls light).
SN_WEEKS, CJ_WEEKS = ["1", "3", "5", "7"], ["2", "4", "6", "8"]
def on(weeks, *vals): return dict(zip(weeks, vals))
TEST_TOP = "work up to a heavy single, no cap, PR allowed"
ws = [
    W("ow_snatch", pid, 1, "Snatch week", ["snatch", "back_squat", "snatch_pull"],
      "mobility_snatch", "primer_snatch",
      [P("snatch", rest=120, notes="Build up through the ramp, then the work sets. Test week: max 3 attempts at any one weight.", by_week=on(SN_WEEKS,
          [G(5, 2, 0.72, "snatch")], [G(5, 2, 0.77, "snatch")],
          [G(3, 2, 0.80, "snatch"), G(2, 1, 0.85, "snatch")],
          [G(1, 1, None, None, target=TEST_TOP), G(2, 1, 0.85, "snatch", of_day_max=True)]))],
      [P("back_squat", rest=150, by_week=on(SN_WEEKS, [G(4, 4, 0.75, "back_squat")], [G(4, 3, 0.80, "back_squat")],
          [G(4, 2, 0.85, "back_squat")], [G(2, 3, 0.70, "back_squat")]))],
      [P("snatch_pull", rest=120, by_week=on(SN_WEEKS, [G(3, 3, 0.90, "snatch")], [G(3, 3, 0.95, "snatch")],
          [G(3, 2, 1.00, "snatch")], [G(2, 3, 0.85, "snatch")]))],
      [], (20, 12, 7, 0), ["bonus_overhead", "bonus_posterior"],
      {"type": "single_at_pct", "exercise_id": "snatch", "pct": 0.85,
       "pct_by_week": on(SN_WEEKS, 0.85, 0.87, 0.90, None), "pr_attempt_weeks": [7],
       "description": "Make a clean single at 85% of your best snatch (87% in week 3, 90% in week 5). Week 7: new best snatch."},
      notes="Mirror of the approved C&J day: snatch, back squat, snatch pull."),
    W("ow_clean_jerk", pid, 2, "Clean & jerk week", ["clean_and_jerk", "front_squat", "clean_pull"],
      "mobility_clean_jerk", "primer_clean_jerk",
      [P("clean_and_jerk", rest=120, notes="Build up through the ramp, then the work sets. Test week: max 3 attempts at any one weight.", by_week=on(CJ_WEEKS,
          [G(5, "1+1", 0.75, "clean_and_jerk")], [G(5, "1+1", 0.80, "clean_and_jerk")],
          [G(3, "1+1", 0.80, "clean_and_jerk"), G(2, "1+1", 0.85, "clean_and_jerk")],
          [G(1, "1+1", None, None, target=TEST_TOP), G(2, "1+1", 0.85, "clean_and_jerk", of_day_max=True)]))],
      [P("front_squat", rest=150, by_week=on(CJ_WEEKS, [G(4, 3, 0.75, "front_squat")], [G(4, 3, 0.80, "front_squat")],
          [G(4, 2, 0.85, "front_squat")], [G(2, 3, 0.70, "front_squat")]))],
      [P("clean_pull", rest=120, by_week=on(CJ_WEEKS, [G(3, 3, 0.90, "clean")], [G(3, 3, 0.95, "clean")],
          [G(3, 2, 1.00, "clean")], [G(2, 3, 0.85, "clean")]))],
      [], (20, 12, 7, 0), ["bonus_jerk_strength", "bonus_core"],
      {"type": "single_at_pct", "exercise_id": "clean_and_jerk", "pct": 0.85,
       "pct_by_week": on(CJ_WEEKS, 0.85, 0.87, 0.90, None), "pr_attempt_weeks": [8],
       "description": "Make a clean single at 85% of your best C&J (87% in week 4, 90% in week 6). Week 8: new best C&J."},
      notes="The approved C&J day (4-day block, Day 1), loaded for one session every 2 weeks."),
]
WEEK_PLAN = [
    {"week": 1, "workout_id": "ow_snatch", "phase": "base"},
    {"week": 2, "workout_id": "ow_clean_jerk", "phase": "base"},
    {"week": 3, "workout_id": "ow_snatch", "phase": "build"},
    {"week": 4, "workout_id": "ow_clean_jerk", "phase": "build"},
    {"week": 5, "workout_id": "ow_snatch", "phase": "heavy"},
    {"week": 6, "workout_id": "ow_clean_jerk", "phase": "heavy"},
    {"week": 7, "workout_id": "ow_snatch", "phase": "test"},
    {"week": 8, "workout_id": "ow_clean_jerk", "phase": "test"},
]
add_program({
    "id": pid, "name": "Once a week: alternating snatch / C&J", "author": "this app, from the approved C&J day",
    "level": "intermediate", "days_per_week": 1, "cycle_weeks": 8,
    "summary": "One 60-minute session a week, any day. Odd weeks are snatch days, even weeks are clean & jerk days, so each lift is trained every 2 weeks. An 8-week wave gives each lift base, build, heavy and test sessions, then repeats with new maxes. Made for weeks with 2 CrossFit sessions outside the plan.",
    "week_plan": WEEK_PLAN,
    "by_week_keys": "by_week and pct_by_week in this program are keyed by the wave's calendar week (snatch day: 1, 3, 5, 7; C&J day: 2, 4, 6, 8).",
    "design_basis": [
        "Same session shape and loads as the 4-day block's C&J and snatch days, so the approved template is unchanged.",
        "With one exposure every 2 weeks, recovery between sessions is not the limit, so there is no light deload session; the test session's light squats and pulls (2 sets @ 70-85%) take its place.",
        "Each lift is tested every 8 weeks, inside the 8-12 week guidance for intermediates (BarBend).",
        "Classic-lift volume stays inside Prilepin's chart.",
    ],
    "progression": [
        "Test week (7 for snatch, 8 for C&J): a new best replaces the max for the next wave.",
        "No new best on test day but every heavy-week set made: add +1 kg snatch / +2 kg C&J, +2.5 kg to the squat for the next wave.",
        "Missed 2 or more work sets in a session: repeat that session's loads 2 weeks later instead of moving on.",
        "Missed a week: do the planned session the next week and shift the wave by a week, so the alternation stays snatch, C&J.",
    ],
    "fatigue_rule": "If a CrossFit session was the day before, or legs are wrecked: use the base-session percentages (week 1 or 2 loads) for that day, keep the challenge, skip the bonus. A test session moves to the next week of that lift instead.",
    "deload": "No separate deload week; test sessions have light squats and pulls. Take an easy week whenever CrossFit has been heavy.",
    "required_maxes": ["snatch", "clean_and_jerk", "clean", "front_squat", "back_squat"],
    "sources": ["https://torokhtiy.com/blogs/guides/prilepins-chart",
                "https://barbend.com/news/how-often-should-weightlifters-max-out-lifts/",
                "https://www.strengthlog.com/intermediate-olympic-weightlifting-program/"],
}, ws)

# ======================= Program 1: 4-day percentage block (app core) =======================
pid = "p_oly_4day_block"
def wk(*vals): return {str(i+1): v for i, v in enumerate(vals)}
ws = [
    W("ob_d1_clean_jerk", pid, 1, "Clean & jerk day", ["clean_and_jerk", "front_squat", "clean_pull"],
      "mobility_clean_jerk", "primer_clean_jerk",
      [P("clean_and_jerk", rest=120, notes="Build up through the ramp, then the work sets.", by_week=wk(
          [G(5, "1+1", 0.75, "clean_and_jerk")], [G(5, "1+1", 0.80, "clean_and_jerk")],
          [G(3, "1+1", 0.80, "clean_and_jerk"), G(2, "1+1", 0.85, "clean_and_jerk")], [G(4, "1+1", 0.65, "clean_and_jerk")]))],
      [P("front_squat", rest=150, by_week=wk([G(4, 3, 0.75, "front_squat")], [G(4, 3, 0.80, "front_squat")],
          [G(4, 2, 0.85, "front_squat")], [G(3, 3, 0.65, "front_squat")]))],
      [P("clean_pull", rest=120, by_week=wk([G(3, 3, 0.90, "clean")], [G(3, 3, 0.95, "clean")],
          [G(3, 2, 1.00, "clean")], [G(2, 3, 0.85, "clean")]))],
      [], (20, 12, 7, 0), ["bonus_jerk_strength", "bonus_core"],
      chal_single("clean_and_jerk", 0.85, wk(0.85, 0.85, 0.88, None), "Make a clean single at 85% of your best C&J (88% in week 3, none in the deload)."),
      notes="Your sample day, with week-by-week loading added."),
    W("ob_d2_snatch", pid, 2, "Snatch day", ["snatch", "back_squat", "snatch_pull"],
      "mobility_snatch", "primer_snatch",
      [P("snatch", rest=120, by_week=wk([G(5, 2, 0.72, "snatch")], [G(5, 2, 0.77, "snatch")],
          [G(3, 2, 0.80, "snatch"), G(2, 1, 0.85, "snatch")], [G(4, 2, 0.65, "snatch")]))],
      [P("back_squat", rest=150, by_week=wk([G(4, 4, 0.75, "back_squat")], [G(4, 3, 0.80, "back_squat")],
          [G(4, 2, 0.85, "back_squat")], [G(3, 4, 0.65, "back_squat")]))],
      [P("snatch_pull", rest=120, by_week=wk([G(3, 3, 0.90, "snatch")], [G(3, 3, 0.95, "snatch")],
          [G(3, 2, 1.00, "snatch")], [G(2, 3, 0.85, "snatch")]))],
      [], (20, 12, 7, 0), ["bonus_overhead", "bonus_posterior"],
      chal_single("snatch", 0.85, wk(0.85, 0.85, 0.88, None), "Make a clean single at 85% of your best snatch (88% in week 3, none in the deload).")),
    W("ob_d3_power", pid, 3, "Power and position day", ["power_snatch", "power_clean_jerk", "back_squat"],
      "mobility_full", "primer_both",
      [P("hang_power_snatch", rest=90, by_week=wk([G(5, 2, 0.65, "snatch")], [G(5, 2, 0.68, "snatch")],
          [G(5, 2, 0.70, "snatch")], [G(3, 2, 0.60, "snatch")])),
       P("power_clean", rest=90, notes="Each rep: power clean + power jerk.", by_week=wk(
          [G(5, "1+1", 0.68, "clean")], [G(5, "1+1", 0.70, "clean")], [G(5, "1+1", 0.73, "clean")], [G(3, "1+1", 0.60, "clean")]))],
      [P("overhead_squat", rest=120, by_week=wk([G(3, 3, 0.70, "snatch")], [G(3, 3, 0.75, "snatch")],
          [G(3, 2, 0.80, "snatch")], [G(2, 3, 0.60, "snatch")]), notes="3 s pause in the bottom.")],
      [], [P("romanian_deadlift", [G(3, 6)], 90, intensity={"type": "rir", "value": 2})],
      (22, 10, 0, 7), ["bonus_upper", "bonus_conditioning"],
      {"type": "ratio_check", "description": "Power snatch / snatch ratio: aim for 87-90%. Log your best hang power snatch to track it."},
      notes="Lighter, faster day. Speed and positions over load."),
    W("ob_d4_heavy", pid, 4, "Heavy singles day", ["snatch", "clean_and_jerk", "front_squat"],
      "mobility_full", "primer_both",
      [P("snatch", rest=150, intensity=HEAVY1, by_week=wk(
          [G(1, 1, None, None, target="heavy single, cap 85%"), G(2, 1, 0.80, "snatch")],
          [G(1, 1, None, None, target="heavy single, cap 90%"), G(2, 1, 0.85, "snatch")],
          [G(1, 1, None, None, target="heavy single, no cap (PR allowed)"), G(2, 1, 0.90, "snatch", of_day_max=True)],
          [G(3, 1, 0.75, "snatch")])),
       P("clean_and_jerk", rest=150, intensity=HEAVY1, by_week=wk(
          [G(1, "1+1", None, None, target="heavy single, cap 85%"), G(2, "1+1", 0.80, "clean_and_jerk")],
          [G(1, "1+1", None, None, target="heavy single, cap 90%"), G(2, "1+1", 0.85, "clean_and_jerk")],
          [G(1, "1+1", None, None, target="heavy single, no cap (PR allowed)"), G(2, "1+1", 0.90, "clean_and_jerk", of_day_max=True)],
          [G(3, "1+1", 0.75, "clean_and_jerk")]))],
      [P("front_squat", rest=150, by_week=wk([G(1, 2, 0.85, "front_squat")], [G(1, 2, 0.88, "front_squat")],
          [G(1, 1, 0.92, "front_squat")], [G(2, 2, 0.70, "front_squat")]), notes="Then stop; heavy legs ruin next week's snatch.")],
      [], [], (30, 9, 0, 0), ["bonus_core", "bonus_posterior"],
      {"type": "heavy_single", "description": "Week 3: new best snatch or C&J. Other weeks: hit the cap cleanly.",
       "pr_attempt_weeks": [3]},
      notes="Miss rule: stop a lift after 3 misses at one weight. Back-off singles in week 3 are 90% of the day's top single."),
]
add_program({
    "id": pid, "name": "4-day Olympic block (app core)", "author": "Built for this app from the sources below",
    "level": "intermediate", "days_per_week": 4, "cycle_weeks": 4,
    "summary": "Three build weeks and a deload. C&J day, snatch day, a lighter power day and a heavy-singles day. Your sample C&J day is Day 1.",
    "design_basis": [
        "Classic-lift volume per session kept inside Prilepin's chart (70-80%: 12-24 reps; 80-90%: 10-20; 90%+: 4-10).",
        "Exercise order: classic lift -> pulls/squats (Everett).",
        "Pulls 90-100% of the lift; heavy singles each week (Zajac); deload every 4th week (StrengthLog, Catalyst).",
    ],
    "progression": [
        "After each 4-week block, if every week-3 single was made, raise the reference maxes: +1-2 kg snatch, +2-3 kg C&J, +2.5-5 kg squats. A PR made on Day 4 replaces the max directly.",
        "If you miss 2 or more work sets in a week, repeat that week's loads next week.",
    ],
    "deload": "Week 4: about 65% on the classic lifts, fewer sets, no PR attempts.",
    "required_maxes": ["snatch", "clean_and_jerk", "clean", "jerk", "front_squat", "back_squat"],
    "sources": ["https://torokhtiy.com/blogs/guides/prilepins-chart",
                "https://catalystathletics.com/article/1983/Weightlifting-Program-Design-Exercise-Order",
                "https://www.trainheroic.com/blog/the-great-max-out-debate-what-olympic-weightlifting-coaches-should-know-about-testing-their-athletes-top-end",
                "https://www.strengthlog.com/intermediate-olympic-weightlifting-program/"],
}, ws)

# ======================= Program 2: Catalyst Starter (4-day) =======================
pid = "p_catalyst_starter"
F = lambda n, r: G(n, r)  # by-feel set group
ws = [
    W("cs_d1_cj", pid, 1, "Monday: C&J, clean pull, back squat", ["clean_and_jerk", "clean_pull", "back_squat"],
      "mobility_clean_jerk", "primer_clean_jerk",
      [P("clean_and_jerk", rest=120, intensity=FEEL, by_week=wk([F(5, "2+1")], [F(5, "3+1")], [F(5, 1)], [F(5, 1)], [F(5, "2+1")]))],
      [P("back_squat", rest=150, intensity=FEEL, by_week=wk([F(3, 5)], [F(5, 5)], [F(5, 3)], [F(5, 2)], [F(3, 5)]))],
      [P("clean_pull", rest=120, intensity=FEEL, by_week=wk([F(3, 3)], [F(4, 3)], [F(3, 3)], [F(3, 2)], [F(3, 3)]))],
      [], (18, 13, 8, 0), ["bonus_core", "bonus_jerk_strength"],
      {"type": "best_of_day", "exercise_id": "clean_and_jerk", "description": "Beat last week's top C&J work set."}),
    W("cs_d2_snatch", pid, 2, "Wednesday: snatch, snatch pull, front squat", ["snatch", "snatch_pull", "front_squat"],
      "mobility_snatch", "primer_snatch",
      [P("snatch", rest=120, intensity=FEEL, by_week=wk([F(5, 2)], [F(5, 3)], [F(5, 1)], [F(5, 1)], [F(5, 2)]))],
      [P("front_squat", rest=150, intensity=FEEL, by_week=wk([F(3, 3)], [F(5, 3)], [F(5, 2)], [F(3, 2)], [F(3, 3)]))],
      [P("snatch_pull", rest=120, intensity=FEEL, by_week=wk([F(3, 3)], [F(4, 3)], [F(3, 3)], [F(3, 2)], [F(3, 3)]))],
      [], (18, 13, 8, 0), ["bonus_overhead", "bonus_core"],
      {"type": "best_of_day", "exercise_id": "snatch", "description": "Beat last week's top snatch work set."}),
    W("cs_d3_power", pid, 3, "Thursday: power snatch, power clean + jerk, OHS", ["power_snatch", "power_clean", "overhead_squat"],
      "mobility_full", "primer_both",
      [P("power_snatch", rest=90, intensity=FEEL, notes="Weeks 3-4: hang snatch instead (as the source).",
         by_week=wk([F(5, 2)], [F(5, 3)], [F(5, 3)], [F(5, 2)], [F(5, 2)])),
       P("power_clean", rest=90, intensity=FEEL, notes="Each rep = power clean + power jerk.",
         by_week=wk([F(5, "1+1")], [F(5, "1+1")], [F(5, "1+1")], [F(4, "1+1")], [F(5, "1+1")]))],
      [P("overhead_squat", rest=120, intensity=FEEL, by_week=wk([F(3, 3)], [F(5, 3)], [F(5, 1)], [F(3, 1)], [F(3, 3)]))],
      [], [], (28, 11, 0, 0), ["bonus_upper", "bonus_conditioning"],
      {"type": "best_of_day", "exercise_id": "power_snatch", "description": "Beat last week's top power snatch."},
      notes="Week 2 PC+PJ in the source reads 5x3; this keeps 5 x (1+1) for time. App adaptation."),
    W("cs_d4_singles", pid, 4, "Saturday: heavy singles", ["snatch", "clean_and_jerk", "front_squat"],
      "mobility_full", "primer_both",
      [P("snatch", rest=150, intensity=HEAVY1, by_week=wk([G(1, 1, target="heavy single")], [G(6, 1, target="6 singles, heavy")],
          [G(1, 1, target="heavy single")], [G(1, 1, target="max single (PR attempt)")], [G(1, 1, target="heavy single, cap 90%")])),
       P("clean_and_jerk", rest=150, intensity=HEAVY1, by_week=wk([G(1, "1+1", target="heavy single")], [G(6, "1+1", target="6 singles, heavy")],
          [G(1, "1+1", target="heavy single")], [G(1, "1+1", target="max single (PR attempt)")], [G(1, "1+1", target="heavy single, cap 90%")]))],
      [P("front_squat", rest=150, intensity=HEAVY1, by_week=wk([G(1, 1)], [G(3, 1)], [G(1, 1)], [G(1, 1, target="max")], [G(1, 1, target="cap 90%")]))],
      [], [], (30, 9, 0, 0), ["bonus_core"],
      {"type": "heavy_single", "description": "Week 4: push for max singles. Any new best is a PR.", "pr_attempt_weeks": [4]}),
]
add_program({
    "id": pid, "name": "Catalyst Athletics Starter Program (4-day adaptation)", "author": "Greg Everett, Catalyst Athletics",
    "level": "intermediate", "level_note": "Written as an entry program; works well for intermediates returning to the lifts or who prefer training by feel.",
    "days_per_week": 4, "cycle_weeks": 5,
    "summary": "Loads by feel, no percentages. Weeks 1-2 build volume at the same weights, weeks 3-4 add weight, week 5 recovers. Every Saturday is heavy singles.",
    "progression": ["Week 2 keeps week 1's weights with more volume.", "Weeks 3-4: add weight as able.",
                    "Week 5: repeat week 1 at 5-10% lighter (recovery). Then restart with new bests."],
    "deload": "Week 5 (week 1 at 5-10% lighter).",
    "adaptations": ["The source's weeks 3-4 add Tuesday (power snatch, hang/power clean) to make 5-6 days; this version stays at 4 days and drops Tuesday.",
                    "Daily ab work from the source is offered as the core bonus."],
    "required_maxes": [],
    "sources": ["https://catalystathletics.com/article/131/starter-program-for-catalyst-athletics-online-workouts/"],
}, ws)

# ======================= Program 3: Pendlay 3-day A/B =======================
pid = "p_pendlay_ab"
ws = [
    W("pa_a1", pid, 1, "A1: Snatch singles, clean complex, back squat", ["snatch", "clean", "back_squat"],
      "mobility_full", "primer_both",
      [P("snatch", [G(10, 1)], 75, intensity=TECH),
       P("clean_pull", [G(5, "2+1")], 90, intensity=TECH, notes="Complex: 2 clean pulls + 1 hang clean from knee.")],
      [P("push_press", [G(3, 5)], 120, intensity={"type": "rir", "value": 2}),
       P("back_squat", [G(3, 5)], 150, intensity={"type": "linear", "description": "+2.5-5 kg each session"})],
      [], [], (24, 15, 0, 0), ["bonus_posterior", "bonus_core"],
      {"type": "technique_streak", "exercise_id": "snatch", "description": "Make at least 8 of 10 snatch singles."}),
    W("pa_a2", pid, 2, "A2: Snatch complex, C&J singles, front squat", ["snatch", "clean_and_jerk", "front_squat"],
      "mobility_clean_jerk", "primer_both",
      [P("snatch_pull", [G(5, "2+1")], 90, intensity=TECH, notes="Complex: 2 snatch pulls + 1 hang snatch from knee."),
       P("clean_and_jerk", [G(10, "1+1")], 75, intensity=TECH)],
      [P("front_squat", [G(3, 5)], 150, intensity={"type": "linear", "description": "+2.5-5 kg each session"})],
      [], [], (28, 11, 0, 0), ["bonus_jerk_strength", "bonus_overhead"],
      {"type": "technique_streak", "exercise_id": "clean_and_jerk", "description": "Make at least 8 of 10 C&J singles."},
      notes="The source adds two barbell complexes after this; offered as bonus options instead."),
    W("pa_a3", pid, 3, "A3: Snatch doubles, clean complex, jerk, back squat", ["snatch", "clean", "jerk", "back_squat"],
      "mobility_full", "primer_both",
      [P("snatch", [G(5, 2)], 90, intensity=TECH),
       P("clean_pull", [G(5, "1+1")], 90, intensity=TECH, notes="Complex: clean pull + hang clean from hip."),
       P("split_jerk", [G(5, 2)], 90, intensity=TECH, notes="Source: neck jerk.")],
      [P("back_squat", [G(3, 5)], 150, intensity={"type": "linear", "description": "+2.5-5 kg each session"})],
      [], [], (28, 11, 0, 0), ["bonus_core", "bonus_upper"],
      {"type": "best_of_day", "exercise_id": "snatch", "description": "Beat your best snatch double."}),
    W("pa_b1", pid, 4, "B1: Snatch complex, C&J doubles, back squat", ["snatch", "clean_and_jerk", "back_squat"],
      "mobility_full", "primer_both",
      [P("snatch_pull", [G(5, "2+1")], 90, intensity=TECH, notes="Complex: 2 snatch pulls + 1 hang snatch from hip."),
       P("clean_and_jerk", [G(5, "2+1")], 120, intensity=TECH, notes="C&J doubles: 2 cleans + 1 jerk.")],
      [P("back_squat", [G(3, 5)], 150, intensity={"type": "linear", "description": "+2.5-5 kg each session"})],
      [], [], (28, 11, 0, 0), ["bonus_posterior", "bonus_core"],
      {"type": "best_of_day", "exercise_id": "clean_and_jerk", "description": "Beat your best C&J double."}),
    W("pa_b2", pid, 5, "B2: Snatch singles, hang clean complex, press, front squat", ["snatch", "clean", "front_squat"],
      "mobility_snatch", "primer_both",
      [P("snatch", [G(10, 1)], 75, intensity=TECH),
       P("hang_clean_hip", [G(5, "1+1")], 90, intensity=TECH, notes="Complex: hang clean from hip + hang clean from knee.")],
      [P("strict_press", [G(3, 5)], 90, intensity={"type": "rir", "value": 2}),
       P("front_squat", [G(3, 3)], 150, intensity={"type": "linear", "description": "+2.5 kg each session"})],
      [], [], (24, 15, 0, 0), ["bonus_upper", "bonus_overhead"],
      {"type": "technique_streak", "exercise_id": "snatch", "description": "Make at least 8 of 10 snatch singles."}),
    W("pa_b3", pid, 6, "B3: Hang snatch complex, C&J singles, back squat", ["snatch", "clean_and_jerk", "back_squat"],
      "mobility_clean_jerk", "primer_both",
      [P("hang_snatch_hip", [G(5, "1+1")], 90, intensity=TECH, notes="Complex: hang snatch from hip + from knee."),
       P("clean_and_jerk", [G(10, "1+1")], 75, intensity=TECH)],
      [P("back_squat", [G(3, 5)], 150, intensity={"type": "linear", "description": "+2.5-5 kg each session"})],
      [], [], (28, 11, 0, 0), ["bonus_jerk_strength", "bonus_core"],
      {"type": "technique_streak", "exercise_id": "clean_and_jerk", "description": "Make at least 8 of 10 C&J singles."}),
]
add_program({
    "id": pid, "name": "Pendlay 3-day A/B", "author": "Glenn Pendlay (2010 blog, via Lift Vault)",
    "level": "intermediate", "level_note": "Beginner to early intermediate; good for building technique volume on 3 days.",
    "days_per_week": 3, "cycle_weeks": 2,
    "summary": "Alternating A and B weeks, lots of singles on the classic lifts and linear progression on squats.",
    "progression": ["Classic lifts: as heavy as form stays consistent (7-8 good of 10).",
                    "Squats: +5 kg (or +2.5 kg) each session.",
                    "When squats or lifts stall: drop 10-20% and build back up."],
    "deload": "No fixed deload; the 10-20% reset acts as one.",
    "required_maxes": [],
    "sources": ["https://liftvault.com/programs/olympic/glenn-pendlay-beginner-olympic-weightlifting-program-spreadsheet/"],
}, ws)

# ======================= Program 4: Chinese-style 3-day peaking block =======================
pid = "p_chinese_peak"
ws = [
    W("cp_d1", pid, 1, "Day 1: Snatch, power C&J, snatch pull, front squat", ["snatch", "power_clean_jerk", "snatch_pull", "front_squat"],
      "mobility_snatch", "primer_snatch",
      [P("snatch", [G(3, 1, 0.90, "snatch"), G(3, 2, 0.85, "snatch")], 120),
       P("power_clean", [G(3, "1+1", 0.90, "clean"), G(3, "1+1", 0.85, "clean")], 120,
         notes="Power clean + power jerk. % of best power clean if you track it; otherwise use ~80% of clean.")],
      [P("front_squat", [G(3, 1, 0.90, "front_squat")], 120)],
      [P("snatch_pull", [G(5, 3, 1.00, "snatch")], 120, notes="Or 5x3 @ 85% if 100% is too much.")],
      [], (25, 7, 7, 0), ["bonus_upper", "bonus_core"],
      chal_single("snatch", 0.90, desc="Make all three snatch singles at 90%.")),
    W("cp_d2", pid, 2, "Day 2: Back squat, clean, hang snatch, deadlift", ["back_squat", "clean", "hang_snatch"],
      "mobility_full", "primer_both",
      [P("clean", [G(5, 2, 0.85, "clean")], 120), P("hang_snatch_knee", [G(4, 3, 0.80, "snatch")], 120,
         notes="Source: 5x3 @ 85%; trimmed to 4x3 @ 80% to fit 60 min (app adaptation).")],
      [P("back_squat", [G(3, 1, 0.90, "back_squat"), G(2, 3, 0.85, "back_squat")], 150,
         notes="Source puts squats first in this session; done after the lifts here for safety.")],
      [P("clean_deadlift", [G(3, 3, 1.00, "clean_and_jerk")], 120, notes="Source: 5x3; trimmed to 3x3.")],
      [], (20, 12, 7, 0), ["bonus_core", "bonus_posterior"],
      {"type": "volume_complete", "description": "Complete every set as written."}),
    W("cp_d3", pid, 3, "Day 3: Snatch, C&J, clean pull, front squat", ["snatch", "clean_and_jerk", "clean_pull", "front_squat"],
      "mobility_clean_jerk", "primer_both",
      [P("snatch", [G(3, 1, 0.90, "snatch"), G(2, 2, 0.85, "snatch")], 120),
       P("clean_and_jerk", [G(3, "1+1", 0.90, "clean_and_jerk"), G(2, "1+1", 0.85, "clean_and_jerk")], 120)],
      [P("front_squat", [G(2, 1, 0.90, "front_squat"), G(2, 3, 0.85, "front_squat")], 150)],
      [P("clean_pull", [G(3, 3, 1.00, "clean_and_jerk")], 120)],
      [], (24, 9, 6, 0), ["bonus_jerk_strength"],
      chal_single("clean_and_jerk", 0.90, desc="Make all three C&J singles at 90%."),
      notes="Source adds jerk dip 3x3 @ 100% of C&J; it's the bonus option here."),
]
add_program({
    "id": pid, "name": "Chinese-style 3-day peaking block", "author": "OWL Sheets (via Boostcamp / Lift Vault)",
    "level": "intermediate", "days_per_week": 3, "cycle_weeks": 4,
    "summary": "Short, very heavy block (lots of 85-90% work) to peak for a test. Use occasionally, after a block of Program 1 or 2, not as a default.",
    "progression": ["Week 1 as written (from the source).",
                    "Weeks 2-3 (app assumption, source sheets not readable): add 1-2% to the 90% singles if all were made; go higher on a good day, as the source allows.",
                    "Week 4 (app assumption): Day 1 and 2 at 75-80%, Day 3 = max-out test."],
    "deload": "Optional light week before repeating (source).",
    "required_maxes": ["snatch", "clean_and_jerk", "clean", "front_squat", "back_squat"],
    "sources": ["https://www.boostcamp.app/users/kMo6ix-3-day-chinese-weightlifting-program",
                "https://liftvault.com/programs/olympic/3-day-chinese-olympic-weightlifting-program-spreadsheet/"],
}, ws)

# ---------------------------------------------------------------- templates, challenges, guidelines
TEMPLATES = [
    {"program_id": "p_oly_1x_week", "schedule": {"any_day": True, "odd_weeks": "ow_snatch", "even_weeks": "ow_clean_jerk"}},
    {"program_id": "p_oly_4day_block", "schedule": {"mon": "ob_d1_clean_jerk", "tue": "ob_d2_snatch", "thu": "ob_d3_power", "sat": "ob_d4_heavy"}},
    {"program_id": "p_catalyst_starter", "schedule": {"mon": "cs_d1_cj", "wed": "cs_d2_snatch", "thu": "cs_d3_power", "sat": "cs_d4_singles"}},
    {"program_id": "p_pendlay_ab", "schedule": {"week_a": {"mon": "pa_a1", "wed": "pa_a2", "fri": "pa_a3"},
                                                "week_b": {"mon": "pa_b1", "wed": "pa_b2", "fri": "pa_b3"}}},
    {"program_id": "p_chinese_peak", "schedule": {"mon": "cp_d1", "wed": "cp_d2", "fri": "cp_d3"}},
]
SUGGESTED_ROTATION = {
    "default_program": "p_oly_1x_week",
    "description": "Default: the once-a-week program, wave after wave. In weeks with more time, a suggested year: alternate the core block and Catalyst, and run the Chinese peaking block before a test.",
    "sequence": ["p_oly_4day_block", "p_oly_4day_block", "p_catalyst_starter", "p_oly_4day_block", "p_chinese_peak"],
    "test_frequency": "Test true maxes every 9-12 weeks (intermediate guidance, via BarBend).",
}
CHALLENGES = [
    {"id": "ch_single_pct", "name": "Single at X%", "rule": "Make a clean single at the target % of your best (85%, 90%, 95%)."},
    {"id": "ch_pr", "name": "New PR", "rule": "New best snatch, C&J, clean, jerk or squat. Only on PR-attempt days."},
    {"id": "ch_tech_streak", "name": "Technique streak", "rule": "8+ good of 10 singles, or 10/10 at 80%."},
    {"id": "ch_daily_min", "name": "Rising daily minimum", "rule": "Your worst heavy-single day this block beats your worst from last block (Zajac)."},
    {"id": "ch_ratio_snatch_cj", "name": "Snatch/C&J ratio", "rule": "Snatch reaches 80% of C&J (typical range 78-83%, Everett)."},
    {"id": "ch_ratio_power", "name": "Power/full ratio", "rule": "Power snatch or power clean reaches 87-90% of the full lift."},
    {"id": "ch_ratio_squat", "name": "Front squat/C&J ratio", "rule": "Front squat reaches 130-135% of C&J."},
    {"id": "ch_streak", "name": "Consistency streak", "rule": "Consecutive weeks with every planned session done."},
]
GUIDELINES = {
    "prilepin_chart": [
        {"pct": "55-65", "reps_per_set": "3-6", "optimal_total": 24, "range": "18-30"},
        {"pct": "70-80", "reps_per_set": "3-6", "optimal_total": 18, "range": "12-24"},
        {"pct": "80-90", "reps_per_set": "2-4", "optimal_total": 15, "range": "10-20"},
        {"pct": "90+", "reps_per_set": "1-2", "optimal_total": 7, "range": "4-10"},
    ],
    "prilepin_note": "Descriptive data from 1970s Soviet lifters, classic lifts only; Everett calls it of limited use. Used here as a sanity cap.",
    "rest_sec": {"heavy_singles_90plus": [150, 180], "classic_70_85": [90, 120], "squats_pulls": [120, 180], "accessories": [60, 90]},
    "session_order": "Warmup -> mobility -> empty-bar primer -> classic lift -> pull or squat -> accessories. Fastest/most technical first.",
    "miss_rule": "Stop a lift after 3 misses at one weight (1 if the miss is from lack of strength).",
    "ratios": {"snatch_of_cj": [0.78, 0.83], "back_squat_of_clean": [1.25, 1.35], "front_squat_of_cj": [1.30, 1.35],
               "power_of_full": [0.87, 0.90], "pulls_of_lift": [0.90, 1.10]},
    "estimating_missing_maxes": "If you only know snatch and C&J: clean ~ C&J x 1.03, jerk ~ C&J x 1.03, front squat ~ C&J x 1.3, back squat ~ clean x 1.3. Replace with real numbers as soon as you test them.",
    "sources": ["https://torokhtiy.com/blogs/guides/prilepins-chart",
                "https://catalystathletics.com/article/2229/Prilepins-Table-for-Olympic-Weightlifting/",
                "https://catalystathletics.com/article/1786/The-Relation-of-Snatch-Clean-Jerk-and-Squat-Weights/",
                "https://catalystathletics.com/article/1728/The-Trouble-with-Pulls-Snatch-Clean-Pull-Weights/",
                "https://digitalcommons.georgiasouthern.edu/health-kinesiology-facpubs/205",
                "https://barbend.com/news/how-often-should-weightlifters-max-out-lifts/",
                "https://barbend.com/mobility-drills-for-weightlifting/",
                "https://torokhtiy.com/blogs/warm-body-cold-mind/front-rack-mobility-secrets"],
}

# ---------------------------------------------------------------- validate
used = set()
def walk(o):
    if isinstance(o, dict):
        if "exercise_id" in o: used.add(o["exercise_id"])
        for v in o.values(): walk(v)
    elif isinstance(o, list):
        for v in o: walk(v)
walk([WORKOUTS, MOBILITY, PRIMERS, BONUS, WARMUP, COOLDOWN, CHALLENGES])
assert used <= EX, used - EX
for p in PROGRAMS:
    for w in WORKOUTS:
        if w["program_id"] != p["id"]: continue
        for b in w["blocks"]:
            for e in b.get("exercises", []):
                if "by_week" not in e: continue
                if p.get("week_plan"):
                    want = {str(x["week"]) for x in p["week_plan"] if x["workout_id"] == w["id"]}
                    assert set(e["by_week"]) == want, (w["id"], e["exercise_id"])
                else:
                    assert len(e["by_week"]) == p["cycle_weeks"], (w["id"], e["exercise_id"])

db = {
    "schema_version": "2.1.0", "content_version": "2026.12.12-1",
    "changelog": "Added the once-a-week program (p_oly_1x_week): alternating snatch / C&J weeks, 8-week wave.", "generated": "2026-12-12",
    "meta": {
        "level": "intermediate",
        "discipline": "Olympic weightlifting (snatch, clean & jerk), with squats, pulls and accessories in support.",
        "default_session_minutes": 60, "units": "kg",
        "session_template": [
            {"block": "warmup", "minutes": 6}, {"block": "mobility", "minutes": 6}, {"block": "technique_primer", "minutes": 6},
            {"block": "classic_lift", "minutes": "18-32"}, {"block": "strength", "minutes": "8-16"},
            {"block": "pull_or_accessory", "minutes": "0-8"}, {"block": "cooldown", "minutes": 3},
            {"block": "bonus (optional, extra)", "minutes": "8-10"}],
        "assumptions": [
            "Training level: intermediate (chosen by the user).",
            "Equipment: full gym (confirmed).",
            "Schedule: 1 weightlifting session a week (the once-a-week program), plus 2 CrossFit sessions outside the plan (confirmed). The 3-4 day programs stay for weeks with more time.",
            "No competition date; PR attempts are scheduled inside each program instead.",
            "Percentages are of your current best for the named lift (field 'of'). The Catalyst and Pendlay programs use load-by-feel instead.",
            "Where a source gave no rule or could not be read in full, the dataset says 'app assumption' or 'app adaptation'.",
        ],
        "notation": {
            "1+1": "Complex: e.g. clean + jerk, or 2+1 = 2 cleans then 1 jerk.",
            "by_week": "Sets for each week of the program's cycle, keyed '1'..'n'.",
            "of_day_max": "Percentage is of the heavy single made earlier in the same session.",
        },
    },
    "guidelines": GUIDELINES,
    "warmup": {"general": WARMUP, "work_up_sets": RAMP, "cooldown": COOLDOWN},
    "mobility_blocks": [{"id": k, **v} for k, v in MOBILITY.items()],
    "technique_primers": [{"id": k, **v} for k, v in PRIMERS.items()],
    "bonus_blocks": [{"id": k, **v} for k, v in BONUS.items()],
    "challenges": CHALLENGES,
    "programs": PROGRAMS,
    "weekly_templates": TEMPLATES,
    "suggested_rotation": SUGGESTED_ROTATION,
    "workouts": WORKOUTS,
    "exercises": EXERCISES,
}
json.dump(db, open(OUT, "w"), indent=2, ensure_ascii=False)
print("programs", len(PROGRAMS), "workouts", len(WORKOUTS), "exercises", len(EXERCISES))
for w in WORKOUTS: print(f"{w['id']:20s} {w['estimated_minutes']}")
