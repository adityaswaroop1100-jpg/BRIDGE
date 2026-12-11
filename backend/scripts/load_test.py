"""Async concurrency load test for BRIDGE API (supports staging URL or in-process ASGI)."""

import argparse
import asyncio
import statistics
import time

import httpx


async def _run_student_flow(
    client: httpx.AsyncClient, question_id: str, idx: int
) -> tuple[bool, float]:
    t0 = time.perf_counter()
    headers = {"X-Forwarded-For": f"10.0.0.{(idx % 200) + 1}"}
    try:
        r0 = await client.post(
            "/api/students",
            json={"name": f"LoadLearner-{idx}", "language": "en", "mode": "universal"},
            headers=headers,
        )
        if r0.status_code != 200:
            if idx == 0:
                print(f"DEBUG_FAIL_R0 status={r0.status_code} body={r0.text[:150]}")
            return False, (time.perf_counter() - t0) * 1000
        student_id = r0.json()["id"]

        r1 = await client.get("/api/health", headers=headers)
        if r1.status_code != 200:
            if idx == 0:
                print(f"DEBUG_FAIL_R1 status={r1.status_code} body={r1.text[:150]}")
            return False, (time.perf_counter() - t0) * 1000
        r2 = await client.post(
            "/api/attempts/parse",
            data={"text": "(a + b)^2\na^2 + b^2", "input_type": "typed", "lang": "en"},
            headers=headers,
        )
        if r2.status_code != 200:
            if idx == 0:
                print(f"DEBUG_FAIL_R2 status={r2.status_code} body={r2.text[:150]}")
            return False, (time.perf_counter() - t0) * 1000
        r3 = await client.post(
            "/api/attempts/confirm",
            json={
                "student_id": student_id,
                "question_id": question_id,
                "input_type": "typed",
                "steps": ["(x + 3)^2", "x^2 + 9"],
            },
            headers=headers,
        )
        if r3.status_code != 200:
            if idx == 0:
                print(f"DEBUG_FAIL_R3 status={r3.status_code} body={r3.text[:150]}")
            return False, (time.perf_counter() - t0) * 1000
        r4 = await client.post(f"/api/diagnose/{student_id}", headers=headers)
        ok = r4.status_code == 200
        if not ok and idx == 0:
            print(f"DEBUG_FAIL_R4 status={r4.status_code} body={r4.text[:150]}")
        return ok, (time.perf_counter() - t0) * 1000
    except Exception as exc:
        if idx == 0:
            print(f"DEBUG_EXC {exc}")
        return False, (time.perf_counter() - t0) * 1000


async def main_async(users: int, base_url: str, in_process: bool) -> int:
    if in_process:
        from app.db import SessionLocal, init_db
        from app.main import app
        from app.seed.loader import seed_db

        init_db()
        db = SessionLocal()
        try:
            seed_db(db)
        finally:
            db.close()

        transport = httpx.ASGITransport(app=app)
        client_cm = httpx.AsyncClient(transport=transport, base_url="http://testserver")
    else:
        client_cm = httpx.AsyncClient(base_url=base_url, timeout=15.0)

    async with client_cm as client:
        q_resp = await client.get("/api/questions?topic=all&limit=1&lang=en")
        q_data = q_resp.json() if q_resp.status_code == 200 else {}
        questions = q_data.get("questions", []) if isinstance(q_data, dict) else q_data
        question_id = questions[0]["id"] if questions else "q-1"

        results = await asyncio.gather(*[_run_student_flow(client, question_id, i) for i in range(users)])

    latencies = sorted(lat for _, lat in results)
    ok_count = sum(1 for ok, _ in results if ok)
    err_rate = ((users - ok_count) / users) * 100 if users else 0.0
    p50 = statistics.median(latencies) if latencies else 0.0
    p95 = latencies[min(len(latencies) - 1, int(0.95 * len(latencies)))] if latencies else 0.0
    p99 = latencies[min(len(latencies) - 1, int(0.99 * len(latencies)))] if latencies else 0.0

    print(
        f"LOAD_TEST users={users} ok={ok_count}/{users} error_rate={err_rate:.1f}% "
        f"p50={p50:.1f}ms p95={p95:.1f}ms p99={p99:.1f}ms"
    )
    return 0 if err_rate <= 5.0 else 1


def main() -> int:
    parser = argparse.ArgumentParser()
    parser.add_argument("--users", type=int, default=50)
    parser.add_argument("--base-url", default="http://127.0.0.1:8000")
    parser.add_argument("--in-process", action="store_true")
    args = parser.parse_args()
    return asyncio.run(main_async(args.users, args.base_url, args.in_process))


if __name__ == "__main__":
    raise SystemExit(main())
