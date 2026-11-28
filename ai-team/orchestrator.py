import os
import sys
import argparse
from pathlib import Path
from dotenv import load_dotenv
from google import genai
from google.genai import types
from groq import Groq

# Load keys from ai-team/.env
load_dotenv()

GEMINI_KEY = os.getenv("GEMINI_API_KEY")
GROQ_KEY = os.getenv("GROQ_API_KEY")

if not GEMINI_KEY or not GROQ_KEY:
    print("[ERROR] Missing GEMINI_API_KEY or GROQ_API_KEY in ai-team/.env")
    sys.exit(1)

gemini_client = genai.Client(api_key=GEMINI_KEY)
groq_client = Groq(api_key=GROQ_KEY)

# Project root directory (cn-mastery-platform/)
ROOT_DIR = Path(__file__).resolve().parent.parent

# Specialized System Prompts for the 4-Agent Team
AGENTS = {
    "architect": {
        "provider": "gemini",
        "model": "gemini-4-hydrogen",
        "system": (
            "You are a Principal Systems Architect specializing in MERN Stack, "
            "3D WebGL/Three.js, Image Processing, and B.Tech Computer Networks curricula. "
            "Produce clean, modular, zero-cost architecture specs and file blueprints."
        ),
    },
    "backend": {
        "provider": "groq",
        "model": "openai/gpt-oss-120b",
        "system": (
            "You are a Senior Node.js/Express, MongoDB, Groq LLM, and Image Processing Engineer. "
            "Write production-ready, bug-free ES Module backend code with proper error handling "
            "and security best practices. Output clean code without unnecessary chatter."
        ),
    },
    "frontend": {
        "provider": "gemini",
        "model": "gemini-4-hydrogen",  # or "gemini-3.5-flash-lite"
        "system": (
            "You are a Senior React, Tailwind CSS, and Three.js (React Three Fiber) Frontend Engineer. "
            "Build colorful, minimalistic UIs with manual Light/Dark mode toggles, interactive 3D "
            "Computer Network visualizations, structured notes, quizzes, and gamified rewards."
        ),
    },
    "qa": {
        "provider": "groq",
        "model": "openai/gpt-oss-20b",
        "system": (
            "You are a strict Senior QA & Security Code Reviewer. Inspect code for syntax errors, "
            "missing imports, API mismatches, XSS/injection flaws, and broken React/Express logic. "
            "Return 'PASS' if clean, or list exact line-level fixes."
        ),
    },
}


def run_agent(agent_name: str, prompt: str) -> str:
    cfg = AGENTS[agent_name]
    print(f"\n[*] Dispatching to [{agent_name.upper()} AGENT] ({cfg['provider']} -> {cfg['model']})...")

    if cfg["provider"] == "gemini":
        try:
            response = gemini_client.models.generate_content(
                model=cfg["model"],
                contents=prompt,
                config=types.GenerateContentConfig(
                    system_instruction=cfg["system"],
                    temperature=0.2,
                ),
            )
            return response.text.strip()
        except Exception as e:
            if "503" in str(e) or "429" in str(e):
                print(f"    [WARN] Gemini busy ({cfg['model']}). Auto-switching to Groq fallback...")
                completion = groq_client.chat.completions.create(
                    model="openai/gpt-oss-120b",
                    messages=[
                        {"role": "system", "content": cfg["system"]},
                        {"role": "user", "content": prompt},
                    ],
                    temperature=0.2,
                    max_tokens=4096,
                )
                return completion.choices[0].message.content.strip()
            raise

    elif cfg["provider"] == "groq":
        completion = groq_client.chat.completions.create(
            model=cfg["model"],
            messages=[
                {"role": "system", "content": cfg["system"]},
                {"role": "user", "content": prompt},
            ],
            temperature=0.2,
            max_tokens=4096,
        )
        return completion.choices[0].message.content.strip()

    raise ValueError(f"Unknown provider for agent: {agent_name}")


def test_team():
    print("=== Running 4-Agent Health Check ===")
    for name in ["architect", "backend", "frontend", "qa"]:
        try:
            reply = run_agent(name, "Reply with exactly: READY")
            print(f"    [OK] {name.upper()}: {reply[:60]}")
        except Exception as e:
            print(f"    [FAIL] {name.upper()}: {e}")
    print("\n=== Health Check Complete ===")


def review_file(relative_path: str):
    target = ROOT_DIR / relative_path
    if not target.exists():
        print(f"[ERROR] File not found: {target}")
        return
    code = target.read_text(encoding="utf-8")
    report = run_agent(
        "qa",
        f"Audit this file ({relative_path}) for bugs, missing imports, or security issues:\n\n{code}",
    )
    print("\n--- QA REVIEW REPORT ---")
    print(report)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="4-Agent AI Orchestrator for CN Mastery Platform")
    parser.add_argument("--test", action="store_true", help="Test all 4 agents (Gemini + Groq)")
    parser.add_argument("--agent", choices=AGENTS.keys(), help="Run a specific agent with a prompt")
    parser.add_argument("--prompt", type=str, help="Task prompt for the selected agent")
    parser.add_argument("--review", type=str, help="Run QA Agent on a project file (e.g., backend/server.js)")

    args = parser.parse_args()

    if args.test:
        test_team()
    elif args.review:
        review_file(args.review)
    elif args.agent and args.prompt:
        print(run_agent(args.agent, args.prompt))
    else:
        parser.print_help()
