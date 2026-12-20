export const deploymentHarness = String.raw`
def _deployment(ns, case):
    import os, logging.config, tempfile, pathlib, re, math
    if case == "settings":
        from pydantic_settings import BaseSettings
        config = ns["ServiceConfig"]
        assert issubclass(config, BaseSettings), "Inherit from BaseSettings"
        defaults = dict(service_name="canvas-service", host="0.0.0.0", port=8000,
                        log_level="INFO", allowed_origins=["http://localhost:5173"])
        saved = os.environ.copy()
        try:
            for key in defaults: os.environ.pop(key.upper(), None)
            assert config().model_dump() == defaults, "Check the five defaults"
            os.environ.update(PORT="9123", SERVICE_NAME="preview")
            assert config().model_dump() == dict(defaults, port=9123, service_name="preview"), "Check environment overrides"
        finally:
            os.environ.clear()
            os.environ.update(saved)
    elif case == "logging":
        root = logging.getLogger()
        old, level = root.handlers[:], root.level
        stream = io.StringIO()
        with tempfile.TemporaryDirectory() as tmp, contextlib.chdir(tmp), contextlib.redirect_stderr(stream), contextlib.redirect_stdout(stream):
            try:
                ns["setup_logging"]()
                log = logging.getLogger("canvas.probe")
                messages = ['quoted "text"\nnext line', "warning", "error"]
                log.debug("hidden")
                log.info(messages[0])
                log.warning(messages[1])
                log.error(messages[2])
                for handler in root.handlers: handler.flush()
                for raw, levels in [(stream.getvalue(), ["INFO", "WARNING", "ERROR"]),
                                    (pathlib.Path("service.log").read_text(), ["ERROR"])]:
                    records = [json.loads(line) for line in raw.splitlines()]
                    assert [r["level"] for r in records] == levels, "Check log levels"
                    assert [r["message"] for r in records] == messages[-len(levels):], "Preserve log messages"
                    assert all(r["time"] and r["logger"] == "canvas.probe" for r in records), "Include time and logger"
            finally:
                for handler in root.handlers[:]:
                    if handler not in old: handler.close()
                root.handlers = old
                root.setLevel(level)
    elif case == "docker":
        text = ns["dockerfile_content"]()
        stages = re.split(r"(?im)^FROM\s+python:3\.12-slim\s+AS\s+", text)
        assert len(stages) == 3, "Use two named python:3.12-slim stages"
        _, build, run = stages
        assert build.lower().startswith("builder") and run.lower().startswith("runner"), "Name the stages builder and runner"
        assert "pyproject.toml" in build and "pip install" in build and "COPY app/" in build, "Install the project in builder"
        assert "--from=builder" in run and "COPY app/ /app/app/" in run, "Copy dependencies and app into runner"
        command = json.loads(next(line[4:] for line in run.splitlines() if line.startswith("CMD ")))
        assert all(arg in command for arg in ["uvicorn", "app.main:app", "8000"]), "Check the uvicorn command"
    elif case == "workflow":
        import yaml
        data = yaml.load(ns["ci_workflow_content"](), Loader=yaml.BaseLoader)
        triggers = data["on"]
        assert "main" in triggers["push"]["branches"] and "pull_request" in triggers, "Check workflow triggers"
        runs = [s["run"] for job in data["jobs"].values() for s in job["steps"] if "run" in s]
        for tool in ("ruff check", "mypy", "pytest", "pip-audit"):
            assert any(re.search(r"(?m)^\s*(?:python -m )?" + tool + r"\b", cmd) for cmd in runs), "Run " + tool
    elif case == "profile":
        calls = []
        def sample(a, b): calls.append((a,b))
        result = ns["profile_function"](sample, 2, 5)
        assert calls == [(2, 5)] * 100, "Measure 100 calls with the supplied arguments"
        elapsed = result["time_seconds"]
        assert result["function"] == "sample" and type(elapsed) is float and math.isfinite(elapsed) and elapsed >= 0, "Return a named measurement"
    else:
        raise ValueError("Unknown deployment case")
    return True
`;
