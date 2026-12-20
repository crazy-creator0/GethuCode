// Collect real pytest cases before checking that they detect incorrect implementations.
export const canvasHarness = String.raw`
def _grade_pytest(job):
    import os, pathlib, sys, tempfile, types, pytest
    def render(word):
        if not word: return ""
        text = " ★ " + word.strip().upper() + " ★ "
        border = "═" * len(text)
        return f"╔{border}╗\n║{text}║\n╚{border}╝"

    module = types.ModuleType("python_c1_project")
    module.ascii_canvas = render
    collected = []
    class Collector:
        def pytest_collection_finish(self, session):
            collected.extend(session.items)
    output = io.StringIO()
    old = sys.modules.get(module.__name__)
    old_plugins = os.environ.get("PYTEST_DISABLE_PLUGIN_AUTOLOAD")
    try:
        sys.modules[module.__name__] = module
        os.environ["PYTEST_DISABLE_PLUGIN_AUTOLOAD"] = "1"
        with tempfile.TemporaryDirectory() as tmp, contextlib.redirect_stdout(output), contextlib.redirect_stderr(output):
            path = pathlib.Path(tmp) / "test_submission.py"
            path.write_text(job["code"], encoding="utf-8")
            status = pytest.main(["-q", "-s", "--tb=short", "-p", "no:cacheprovider", "--import-mode=importlib", str(path)], plugins=[Collector()])
        if status or not collected:
            return {"results": [{"index": i, "threw": True, "actual": output.getvalue()[-900:]} for i in range(len(job["tests"]))]}
        suite = collected[0].module
        def detect(test, *args):
            try: test(*args)
            except AssertionError: return
            raise AssertionError("Add assertions that catch the incorrect result")
        results = []
        for i, case in enumerate(job["tests"]):
            try:
                kind = case.get("canvasTest")
                if case.get("emailTest"):
                    email, expected = case["input"]
                    params = [item.callspec.params for item in collected
                              if item.originalname == "test_validate_email" and hasattr(item, "callspec")]
                    if not any(p.get("email") == email and p.get("expected") is expected for p in params):
                        raise AssertionError("Include the required parametrized case for " + repr(email))
                    original = suite.validate_email
                    try:
                        suite.validate_email = lambda value: not expected if value == email else original(value)
                        detect(suite.test_validate_email, email, expected)
                    finally:
                        suite.validate_email = original
                elif kind == "basic":
                    params = [(item.callspec.params["word"], item.callspec.params["expected_len"])
                              for item in collected if item.originalname == "test_canvas_basic"]
                    for pair in [("A", 1), ("Hi", 2), ("", 0), ("LongerWord", 10)]:
                        if pair not in params: raise AssertionError("Include the four required examples")
                        suite.ascii_canvas = lambda word: "" if word else "unexpected"
                        detect(suite.test_canvas_basic, *pair)
                elif kind == "structure":
                    if suite.canvas.__wrapped__() != render("Test"): raise AssertionError("Check the canvas fixture")
                    for broken in [render("Test").replace("╔", "?"), render("Test").replace("╚", "?"), render("Test") + " ", render("Test") + "\nextra"]:
                        detect(suite.test_canvas_structure, broken)
                else:
                    property_test = suite.test_canvas_property
                    if not getattr(property_test, "is_hypothesis_test", False): raise AssertionError("Use @given")
                    for broken in [render("Sample") + "\nextra", render("Sample") + " ", render("Other")]:
                        suite.ascii_canvas = lambda word: broken
                        detect(property_test.hypothesis.inner_test, "Sample")
                results.append({"index": i, "actual": True})
            except Exception as exc:
                results.append({"index": i, "threw": True, "actual": str(exc)})
            finally:
                suite.ascii_canvas = render
        return {"results": results}
    finally:
        for item in collected: sys.modules.pop(item.module.__name__, None)
        if old is None: sys.modules.pop(module.__name__, None)
        else: sys.modules[module.__name__] = old
        if old_plugins is None: os.environ.pop("PYTEST_DISABLE_PLUGIN_AUTOLOAD", None)
        else: os.environ["PYTEST_DISABLE_PLUGIN_AUTOLOAD"] = old_plugins
`;
