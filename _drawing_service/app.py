"""Run the two Drawing with LLMs pipelines outside the static Jekyll site."""

import argparse
import json
import os
import re
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
from socketserver import ThreadingMixIn
from threading import Lock
from wsgiref.simple_server import WSGIServer, make_server

from drawing_llm.direct import generate_direct
from drawing_llm.generators import Qwen, SDTurbo
from drawing_llm.model import TRACERS
from drawing_llm.scene import compile_scene, plan_scene
from drawing_llm.svg import validate_svg


def result(method, svg, **info):
    # The project's allowlist checks shapes, attributes, references and the 10,000-byte cap.
    validate_svg(svg)
    return {"method": method, "svg": svg, **info}


class Models:
    def __init__(self, models):
        self.qwen = Qwen(models / "qwen2.5-coder-0.5b-instruct-q4_k_m.gguf", mode="scene")
        cli = "sd-cli.exe" if os.name == "nt" else "sd-cli"
        self.diffusion = SDTurbo(
            models / "sd" / cli, models / "sd_turbo_q4_0.gguf",
            taesd=models / "taesd" / "diffusion_pytorch_model.safetensors", mode="framed",
        )

    def language(self, prompt):
        try:
            plan = plan_scene(self.qwen.llm, prompt)
            yield result("qwen", compile_scene(prompt, plan), subject=plan.subject)
        except Exception:
            yield {"failed": "qwen"}
        try:
            yield result("direct", generate_direct(self.qwen.llm, prompt))
        except Exception:
            yield {"failed": "direct"}

    def traces(self, prompt):
        try:
            bitmap = self.diffusion(prompt, seed=42)
        except Exception:
            yield {"failed": "diffusion"}
            return
        for name in ("refined", "contours", "primitives"):
            try:
                yield result(name, TRACERS[name](bitmap))
            except Exception:
                yield {"failed": name}

    def compare(self, prompt):
        # Run both models concurrently. Only one thread ever uses the Qwen context.
        from queue import SimpleQueue
        events = SimpleQueue()

        def send(stream):
            try:
                for item in stream:
                    events.put(item)
            finally:
                events.put(None)

        with ThreadPoolExecutor(max_workers=2) as pool:
            pool.submit(send, self.language(prompt))
            pool.submit(send, self.traces(prompt))
            remaining = 2
            while remaining:
                item = events.get()
                if item is None:
                    remaining -= 1
                else:
                    yield item


def read_prompt(environ):
    size = int(environ.get("CONTENT_LENGTH") or 0)
    if not 0 < size <= 1024:
        raise ValueError
    body = json.loads(environ["wsgi.input"].read(size).decode("utf-8"))
    prompt = body.get("prompt") if isinstance(body, dict) else None
    if not isinstance(prompt, str) or not re.fullmatch(r"""[A-Za-z0-9 ,.'’"!?()+&:/-]{1,160}""", prompt):
        raise ValueError
    if not re.search("[A-Za-z]", prompt):
        raise ValueError
    return " ".join(prompt.split())


def create_app(models, origins):
    busy = Lock()

    def app(environ, respond):
        headers = [("Cache-Control", "no-store"), ("Vary", "Origin"),
                   ("X-Content-Type-Options", "nosniff")]

        def empty(status):
            respond(status, headers + [("Content-Length", "0")])
            return []

        if environ["PATH_INFO"] != "/compare":
            return empty("404 Not Found")
        origin = environ.get("HTTP_ORIGIN")
        if origin not in origins:
            return empty("403 Forbidden")
        headers.append(("Access-Control-Allow-Origin", origin))
        if environ["REQUEST_METHOD"] == "OPTIONS":
            headers.extend([("Access-Control-Allow-Methods", "POST"),
                            ("Access-Control-Allow-Headers", "Content-Type")])
            return empty("204 No Content")
        if environ["REQUEST_METHOD"] != "POST":
            return empty("405 Method Not Allowed")
        if environ.get("CONTENT_TYPE", "").split(";")[0].lower() != "application/json":
            return empty("415 Unsupported Media Type")
        try:
            prompt = read_prompt(environ)
        except (ValueError, RecursionError):
            return empty("400 Bad Request")

        def stream():
            if not busy.acquire(blocking=False):
                empty("429 Too Many Requests")
                return
            try:
                respond("200 OK", headers + [("Content-Type", "application/x-ndjson"),
                                              ("X-Accel-Buffering", "no")])
                yield b'{"started":true}\n'
                for item in models.compare(prompt):
                    yield (json.dumps(item) + "\n").encode("utf-8")
                yield b'{"done":true}\n'
            finally:
                busy.release()

        return stream()
    return app


class PreviewServer(ThreadingMixIn, WSGIServer):
    daemon_threads = True


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="Local Drawing with LLMs preview")
    parser.add_argument("--models", required=True, type=Path)
    parser.add_argument("--port", type=int, default=4063)
    parser.add_argument("--site-port", type=int, default=4062)
    args = parser.parse_args()
    origins = {f"http://{host}:{args.site_port}" for host in ("localhost", "127.0.0.1")}
    app = create_app(Models(args.models.resolve()), origins)
    with make_server("127.0.0.1", args.port, app, server_class=PreviewServer) as server:
        print(f"Drawing service ready on http://127.0.0.1:{args.port}/compare", flush=True)
        server.serve_forever()
