"""Exercise the WSGI endpoint in memory, without weights, a port or a browser."""

import json
import unittest
from io import BytesIO
from threading import Event

if __package__:
    from .app import Models, create_app, result
else:
    from app import Models, create_app, result


ORIGIN = "http://127.0.0.1:4062"
SVG = '<svg xmlns="http://www.w3.org/2000/svg"><circle cx="2" cy="2" r="1"/></svg>'


class FakeModels(Models):
    """Use the actual stream merger and hold diffusion until the reader is ready."""

    def __init__(self):
        self.prompts = []
        self.ready = Event()
        self.ready.set()

    def language(self, prompt):
        self.prompts.append(prompt)
        yield result("qwen", SVG, subject="circle")

    def traces(self, prompt):
        if not self.ready.wait(3):
            yield {"failed": "timeout"}
            return
        self.prompts.append(prompt)
        yield result("refined", SVG)
        yield {"failed": "contours"}


class DrawingTests(unittest.TestCase):
    def setUp(self):
        self.models = FakeModels()
        self.app = create_app(self.models, {ORIGIN, "http://localhost:4062"})

    def request(self, body=b'{"prompt":"blue circle"}', **overrides):
        environ = dict(PATH_INFO="/compare", REQUEST_METHOD="POST", HTTP_ORIGIN=ORIGIN,
                       CONTENT_TYPE="application/json", CONTENT_LENGTH=str(len(body)))
        environ["wsgi.input"] = BytesIO(body)
        environ.update(overrides)
        response = {}

        def respond(status, headers):
            response.update(dict(headers), code=int(status[:3]))

        return response, self.app(environ, respond)

    def empty(self, code, *args, **kwargs):
        response, stream = self.request(*args, **kwargs)
        self.assertEqual(b"".join(stream), b"")
        self.assertEqual(response["code"], code)
        self.assertEqual(response["Cache-Control"], "no-store")
        return response

    def test_preflight_and_origin(self):
        other = "http://localhost:4062"
        headers = self.empty(204, REQUEST_METHOD="OPTIONS", HTTP_ORIGIN=other)
        self.assertEqual(headers["Access-Control-Allow-Origin"], other)
        self.assertEqual(headers["Access-Control-Allow-Methods"], "POST")
        self.assertEqual(headers["Access-Control-Allow-Headers"], "Content-Type")
        self.assertEqual(headers["Vary"], "Origin")
        for method in ("OPTIONS", "POST"):
            denied = self.empty(403, REQUEST_METHOD=method, HTTP_ORIGIN="https://example.org")
            self.assertNotIn("Access-Control-Allow-Origin", denied)
        self.assertFalse(self.models.prompts)

    def test_invalid_requests_never_reach_models(self):
        self.empty(404, PATH_INFO="/")
        self.empty(405, REQUEST_METHOD="GET")
        self.empty(415, CONTENT_TYPE="text/plain")
        self.empty(400, CONTENT_LENGTH="invalid")
        self.empty(400, b" " * 1025)
        for body in (b"", b"{", b"\xff", b"[]", b"{}"):
            self.empty(400, body)
        for prompt in (None, 3, "", "  ", "1234", "a\nb", "<svg>", "狐狸", "a" * 161):
            with self.subTest(prompt=prompt):
                self.empty(400, json.dumps({"prompt": prompt}).encode())
        self.assertFalse(self.models.prompts)

    def test_stream_delivers_first_result_while_busy_then_finishes(self):
        self.models.ready.clear()
        prompt = "  blue   circle " + "x" * 144
        self.assertEqual(len(prompt), 160)
        response, stream = self.request(json.dumps({"prompt": prompt}).encode(),
                                        CONTENT_TYPE="application/json; charset=utf-8")
        self.addCleanup(stream.close)
        self.addCleanup(self.models.ready.set)
        self.assertEqual(json.loads(next(stream)), {"started": True})
        self.assertEqual(response["code"], 200)
        self.assertEqual(response["Access-Control-Allow-Origin"], ORIGIN)
        self.assertEqual(response["Content-Type"], "application/x-ndjson")
        self.assertEqual(response["Cache-Control"], "no-store")
        self.assertEqual(json.loads(next(stream)), {"method": "qwen", "svg": SVG, "subject": "circle"})
        self.empty(429)
        self.assertEqual(self.models.prompts, ["blue circle " + "x" * 144])
        self.models.ready.set()
        self.assertEqual([json.loads(line) for line in b"".join(stream).splitlines()],
                         [{"method": "refined", "svg": SVG}, {"failed": "contours"}, {"done": True}])
        self.assertEqual(self.models.prompts, ["blue circle " + "x" * 144] * 2)
        self.assertEqual(json.loads(list(self.request()[1])[-1]), {"done": True})

    def test_disconnecting_releases_busy_lock(self):
        _, stream = self.request()
        next(stream)
        stream.close()
        response, retry = self.request()
        self.assertTrue(list(retry))
        self.assertEqual(response["code"], 200)


if __name__ == "__main__":
    unittest.main()
