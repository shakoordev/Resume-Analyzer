import json
import logging
from google import genai
from google.genai import errors, types
from app.core.config import settings

_client = None

# Keeps prompts within practical context limits while preserving head + tail of long CVs
MAX_RESUME_CHARS = 48_000

RESUME_ANALYSIS_SCHEMA = {
    "type": "object",
    "properties": {
        "professional_summary": {
            "type": "string",
            "description": "2–4 sentences: role focus, seniority, and standout strengths.",
        },
        "skills": {
            "type": "array",
            "items": {"type": "string"},
            "description": "Distinct technical, tools, and relevant soft skills; no filler words.",
        },
        "experience": {
            "type": "array",
            "items": {
                "type": "object",
                "properties": {
                    "title": {"type": "string"},
                    "company": {"type": "string"},
                    "duration": {"type": "string"},
                    "description": {"type": "string"},
                },
                "required": ["title", "company", "duration", "description"],
            },
        },
        "education": {
            "type": "array",
            "items": {
                "type": "object",
                "properties": {
                    "degree": {"type": "string"},
                    "institution": {"type": "string"},
                    "year": {"type": "string"},
                },
                "required": ["degree", "institution", "year"],
            },
        },
        "inferred_role_focus": {
            "type": "string",
            "description": "Short label e.g. Full-stack Engineer, ML / Data, Product, QA, DevOps.",
        },
        "experience_band": {
            "type": "string",
            "description": "Approximate seniority band: Early-career | Mid-level | Senior | Lead-or-above.",
        },
        "core_strengths": {
            "type": "array",
            "items": {"type": "string"},
            "description": "3–7 distinct strengths tied to evidence in the CV (no generic fluff).",
        },
        "career_highlights": {
            "type": "array",
            "items": {"type": "string"},
            "description": "4–10 concise impact bullets (metrics, ownership, outcomes) recruiter-friendly.",
        },
        "ats_keywords": {
            "type": "array",
            "items": {"type": "string"},
            "description": "10–24 keywords/phrases useful for ATS and job-board search.",
        },
        "resume_improvements": {
            "type": "array",
            "items": {
                "type": "object",
                "properties": {
                    "title": {"type": "string"},
                    "detail": {"type": "string"},
                },
                "required": ["title", "detail"],
            },
            "description": "4–6 specific, actionable resume upgrades with brief rationale.",
        },
    },
    "required": [
        "professional_summary",
        "skills",
        "experience",
        "education",
        "inferred_role_focus",
        "experience_band",
        "core_strengths",
        "career_highlights",
        "ats_keywords",
        "resume_improvements",
    ],
}

SKILLS_NORMALIZE_SCHEMA = {
    "type": "object",
    "properties": {
        "skills": {
            "type": "array",
            "items": {"type": "string"},
        }
    },
    "required": ["skills"],
}

ROADMAP_SCHEMA = {
    "type": "object",
    "properties": {
        "coach_intro": {
            "type": "string",
            "description": "2–3 warm sentences summarizing trajectory and ambition for this role.",
        },
        "time_horizon_hint": {
            "type": "string",
            "description": 'Realistic timeframe e.g. "8–14 weeks part-time".',
        },
        "missing_skills": {"type": "array", "items": {"type": "string"}},
        "roadmap": {
            "type": "array",
            "items": {
                "type": "object",
                "properties": {
                    "step": {"type": "integer"},
                    "summary": {"type": "string"},
                    "description": {"type": "string"},
                },
                "required": ["step", "summary", "description"],
            },
        },
        "recommended_tools": {"type": "array", "items": {"type": "string"}},
    },
    "required": [
        "coach_intro",
        "time_horizon_hint",
        "missing_skills",
        "roadmap",
        "recommended_tools",
    ],
}


def _get_client():
    """Lazily create the Gemini client so the app can start without GEMINI_API_KEY set."""
    global _client
    if not settings.GEMINI_API_KEY:
        return None
    if _client is None:
        _client = genai.Client(api_key=settings.GEMINI_API_KEY)
    return _client


def _strip_code_fences(raw: str) -> str:
    t = raw.strip()
    if t.startswith("```json"):
        t = t[7:]
    elif t.startswith("```"):
        t = t[3:]
    if t.endswith("```"):
        t = t[:-3]
    return t.strip()


def _extract_json_object(text: str) -> str | None:
    """Best-effort: first balanced {...} region for legacy text responses."""
    start = text.find("{")
    if start < 0:
        return None
    depth = 0
    for i in range(start, len(text)):
        if text[i] == "{":
            depth += 1
        elif text[i] == "}":
            depth -= 1
            if depth == 0:
                return text[start : i + 1]
    return None


def _prepare_resume_text(text: str) -> tuple[str, bool]:
    t = (text or "").strip()
    if len(t) <= MAX_RESUME_CHARS:
        return t, False
    head = MAX_RESUME_CHARS // 2
    tail = MAX_RESUME_CHARS - head - 80
    truncated = (
        t[:head]
        + "\n\n[... middle of document omitted for processing efficiency ...]\n\n"
        + t[-tail:]
    )
    return truncated, True


def _coerce_resume_dict(data: dict) -> dict:
    skills_raw = data.get("skills") or []
    skills = []
    for s in skills_raw:
        k = str(s).strip()
        if k and k not in skills:
            skills.append(k)
    skills = skills[:80]

    exp_out = []
    for ex in data.get("experience") or []:
        if not isinstance(ex, dict):
            continue
        exp_out.append(
            {
                "title": str(ex.get("title") or "").strip() or "Role",
                "company": str(ex.get("company") or "").strip() or "Company",
                "duration": str(ex.get("duration") or "").strip() or "N/A",
                "description": str(ex.get("description") or "").strip() or "",
            }
        )

    edu_out = []
    for ed in data.get("education") or []:
        if not isinstance(ed, dict):
            continue
        edu_out.append(
            {
                "degree": str(ed.get("degree") or "").strip() or "N/A",
                "institution": str(ed.get("institution") or "").strip() or "N/A",
                "year": str(ed.get("year") or "").strip() or "N/A",
            }
        )

    def _str_list(key: str, cap: int) -> list[str]:
        raw = data.get(key) or []
        if not isinstance(raw, list):
            return []
        out: list[str] = []
        for x in raw[:cap]:
            s = str(x).strip()
            if s and s not in out:
                out.append(s)
        return out

    improvements_raw = data.get("resume_improvements") or []
    improvements: list[dict] = []
    if isinstance(improvements_raw, list):
        for item in improvements_raw[:8]:
            if not isinstance(item, dict):
                continue
            improvements.append(
                {
                    "title": str(item.get("title") or "").strip() or "Tip",
                    "detail": str(item.get("detail") or "").strip() or "",
                }
            )

    return {
        "professional_summary": str(data.get("professional_summary") or "").strip(),
        "skills": skills,
        "experience": exp_out,
        "education": edu_out,
        "inferred_role_focus": str(data.get("inferred_role_focus") or "").strip(),
        "experience_band": str(data.get("experience_band") or "").strip(),
        "core_strengths": _str_list("core_strengths", 10),
        "career_highlights": _str_list("career_highlights", 12),
        "ats_keywords": _str_list("ats_keywords", 28),
        "resume_improvements": improvements,
    }


def _generate_structured_json(prompt: str, schema: dict) -> dict | list:
    client = _get_client()
    if client is None:
        raise ValueError(
            "GEMINI_API_KEY is not set. Add it to your environment or backend/.env file."
        )
    response = client.models.generate_content(
        model="gemini-2.5-flash",
        contents=prompt,
        config=types.GenerateContentConfig(
            temperature=0.15,
            response_mime_type="application/json",
            response_json_schema=schema,
        ),
    )
    raw = (response.text or "").strip()
    if not raw:
        raise ValueError("Empty model response")
    return json.loads(raw)


def generate_response(prompt: str) -> str:
    """
    Plain-text generation (legacy / non-JSON tasks).
    """
    client = _get_client()
    if client is None:
        raise ValueError(
            "GEMINI_API_KEY is not set. Add it to your environment or backend/.env file."
        )
    try:
        response = client.models.generate_content(
            model="gemini-2.5-flash",
            contents=prompt,
            config=types.GenerateContentConfig(temperature=0.2),
        )
        return response.text or ""
    except errors.APIError as e:
        logging.error("Gemini API Error: %s", str(e))
        raise
    except Exception as e:
        logging.error("Unexpected error communicating with Gemini: %s", str(e))
        raise


def _heuristic_dedupe_skills(skills: list) -> list[str]:
    seen_set: set[str] = set()
    out: list[str] = []
    for s in skills:
        k = str(s).strip()
        if not k:
            continue
        low = k.lower()
        if low in seen_set:
            continue
        seen_set.add(low)
        out.append(k)
    return out


def analyze_resume_text(text: str) -> dict:
    """
    Parses resume text into structured profile data.
    Prefers JSON-schema-constrained output; falls back to legacy parsing if needed.
    """
    body, was_truncated = _prepare_resume_text(text)
    if not body:
        return {
            "professional_summary": "",
            "skills": [],
            "experience": [],
            "education": [],
            "inferred_role_focus": "",
            "experience_band": "",
            "core_strengths": [],
            "career_highlights": [],
            "ats_keywords": [],
            "resume_improvements": [],
            "_meta": {"truncated": False, "empty_input": True},
        }

    trunc_note = (
        "\n\nNote: Excerpt may be partial due to length; infer only from provided text.\n"
        if was_truncated
        else ""
    )

    structured_prompt = f"""You are an expert technical recruiter, ATS specialist, and career coach.
Extract rich, evidence-based structured data from the resume below.

Rules:
- professional_summary: 3–5 sentences: seniority, domains, and what makes this candidate memorable.
- skills: concrete tools, languages, frameworks, platforms, methodologies; merge duplicates; max ~55 items.
- experience: every distinct role; duration as written in CV; description = 2–4 sentences mixing scope + impact where possible.
- education: all degrees/certificates; "N/A" only if truly missing.
- inferred_role_focus: one sharp label (e.g. "Backend / APIs", "Data & ML", "Frontend / UX", "Mobile", "Cloud / DevOps").
- experience_band: one of: Early-career | Mid-level | Senior | Lead-or-above (best guess from CV).
- core_strengths: 4–7 bullets, each a short phrase tied to proof in the CV (not clichés).
- career_highlights: 5–10 bullets; lead with metrics, scale, or ownership when the CV allows; otherwise concrete outcomes.
- ats_keywords: 12–22 search terms recruiters use (role titles, stack, methods) — include synonyms where useful.
- resume_improvements: 5–7 items; each title = punchy fix; detail = one sentence why it helps interviews/ATS.

Resume:
---
{body}
---{trunc_note}"""

    try:
        parsed = _generate_structured_json(structured_prompt, RESUME_ANALYSIS_SCHEMA)
        if not isinstance(parsed, dict):
            raise ValueError("Expected object")
        coerced = _coerce_resume_dict(parsed)
        coerced["_meta"] = {"truncated": was_truncated, "mode": "structured"}
        return coerced
    except Exception as e:
        logging.warning("Structured resume parse failed, using legacy path: %s", e)

    legacy_prompt = f"""
    You are an expert HR recruiter. Return ONLY valid JSON with keys:
    professional_summary, skills, experience, education,
    inferred_role_focus, experience_band, core_strengths, career_highlights, ats_keywords, resume_improvements.
    resume_improvements: array of objects with "title" and "detail" strings.
    experience_band: one of Early-career | Mid-level | Senior | Lead-or-above.

    Resume Text:
    {body}
    """
    try:
        raw_text = _strip_code_fences(generate_response(legacy_prompt).strip())
        try:
            parsed_data = json.loads(raw_text)
        except json.JSONDecodeError:
            blob = _extract_json_object(raw_text) or raw_text
            parsed_data = json.loads(blob)
        coerced = _coerce_resume_dict(parsed_data if isinstance(parsed_data, dict) else {})
        coerced["_meta"] = {"truncated": was_truncated, "mode": "legacy"}
        return coerced
    except Exception as e:
        logging.error("Error parsing Gemini resume response: %s", str(e))
        return {
            "professional_summary": "",
            "skills": [],
            "experience": [],
            "education": [],
            "inferred_role_focus": "",
            "experience_band": "",
            "core_strengths": [],
            "career_highlights": [],
            "ats_keywords": [],
            "resume_improvements": [],
            "_meta": {"truncated": was_truncated, "error": str(e)},
        }


def normalize_skills(raw_skills: list[str]) -> list[str]:
    """
    Standardize skill labels with schema-constrained JSON; falls back to heuristic dedupe.
    """
    base = _heuristic_dedupe_skills(raw_skills)
    if not base:
        return []

    # Cap how many we send to the model for latency and stability
    capped = base[:45]
    if len(base) > 45:
        logging.info("normalize_skills: capped from %d to 45 for API", len(base))

    prompt = f"""Normalize this skill list for ATS and recruiter search:
- Fix spelling and standard names (e.g. "react js" → "React.js", "k8s" → "Kubernetes").
- Remove duplicates and near-duplicates; keep one canonical form.
- Drop vague entries ("hard worker", "team player") unless they are the only soft skills.
- Output only the normalized list, no extra commentary.

Input:
{json.dumps(capped)}"""

    try:
        parsed = _generate_structured_json(prompt, SKILLS_NORMALIZE_SCHEMA)
        if isinstance(parsed, dict):
            arr = parsed.get("skills")
            if isinstance(arr, list):
                out = [str(x).strip() for x in arr if str(x).strip()]
                return _heuristic_dedupe_skills(out)[:60]
    except Exception as e:
        logging.warning("Skill normalization model step failed: %s", e)

    return _heuristic_dedupe_skills(capped)[:60]


def compare_skills_with_job(candidate_skills: list[str], job_description: str) -> dict:
    """Compares candidate skills to a job description (structured JSON)."""
    schema = {
        "type": "object",
        "properties": {
            "match_percentage": {"type": "integer"},
            "matched_skills": {"type": "array", "items": {"type": "string"}},
            "missing_skills": {"type": "array", "items": {"type": "string"}},
            "analysis": {"type": "string"},
        },
        "required": ["match_percentage", "matched_skills", "missing_skills", "analysis"],
    }
    prompt = f"""Compare candidate to job. Be conservative: match_percentage 0–100 integer.

Candidate skills: {json.dumps(candidate_skills)}
Job: {job_description[:12000]}"""

    try:
        parsed = _generate_structured_json(prompt, schema)
        if isinstance(parsed, dict):
            return {
                "match_percentage": int(parsed.get("match_percentage") or 0),
                "matched_skills": list(parsed.get("matched_skills") or []),
                "missing_skills": list(parsed.get("missing_skills") or []),
                "analysis": str(parsed.get("analysis") or ""),
            }
    except Exception as e:
        logging.error("compare_skills_with_job: %s", e)

    return {
        "match_percentage": 0,
        "matched_skills": [],
        "missing_skills": [],
        "analysis": "Could not complete comparison.",
    }


def generate_learning_roadmap(target_job_title: str, candidate_skills: list[str]) -> dict:
    """Learning roadmap with schema-constrained JSON."""
    prompt = f"""You are an encouraging senior mentor. Target role title: "{target_job_title}".
Candidate skills (normalized): {json.dumps(candidate_skills[:45])}.

Deliver:
- coach_intro: 2–3 sentences that feel personal; reference their likely next milestone.
- time_horizon_hint: one line, realistic part-time study (e.g. "About 2–4 months at 6–8 hrs/week").
- missing_skills: top 5–8 skill gaps for THIS role (prioritize high leverage).
- roadmap: 6–9 numbered steps; each summary is a bold outcome; description says how + a micro-win to validate learning.
- recommended_tools: 6–10 specific resources (product names, docs, courses, platforms — not vague)."""

    try:
        parsed = _generate_structured_json(prompt, ROADMAP_SCHEMA)
        if isinstance(parsed, dict):
            return {
                "coach_intro": str(parsed.get("coach_intro") or "").strip(),
                "time_horizon_hint": str(parsed.get("time_horizon_hint") or "").strip(),
                "missing_skills": list(parsed.get("missing_skills") or []),
                "roadmap": list(parsed.get("roadmap") or []),
                "recommended_tools": list(parsed.get("recommended_tools") or []),
            }
    except Exception as e:
        logging.error("Roadmap generation failed: %s", e)

    return {
        "coach_intro": "",
        "time_horizon_hint": "",
        "missing_skills": [],
        "roadmap": [],
        "recommended_tools": [],
    }
