"""Exercise the production account flow in a disposable Podman pod."""

import json
import os
from pathlib import Path
import secrets
import subprocess
import time
from urllib.request import urlopen

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]

# postgres:17-alpine, python:3.13-slim-bookworm and GoTrue v2.200.0.
DB = "docker.io/library/postgres@sha256:1bcc18d81671b02906296aad470ec9778a6b71016ce953092024b680bad007b0"
MAIL = "docker.io/library/python@sha256:1fe519ebd04989f9d6927bfa447fb0767110a1f5934c9fc95d6cfafbfc358c90"
AUTH = "docker.io/supabase/gotrue@sha256:d802683e59043f37d2e08be01cdbdc496f0003d971b0baff6963060180cc601e"


def podman(*args, env=None):
    return subprocess.check_output(
        ["podman", *args], text=True, env=env, timeout=90
    ).strip()


def service(pod, role, image, variables, *args, options=()):
    return podman(
        "run", "-d", "--pull=never", "--log-driver=none", "--pod", pod,
        "--name", pod + "-" + role, *options,
        *(flag for name in variables for flag in ("--env", name)), image, *args,
        env={**os.environ, **variables},
    )


def port(infra, internal):
    host, number = podman("port", infra, str(internal) + "/tcp").rsplit(":", 1)
    if host != "127.0.0.1" or not 1024 <= int(number) <= 65535:
        raise RuntimeError("Expected a local, unprivileged test port")
    return number


def start(pod):
    config = json.loads((HERE.parent / "config.json").read_text())["auth"]
    password = secrets.token_hex(24)
    db = service(
        pod, "db", DB,
        {"POSTGRES_PASSWORD": password, "POSTGRES_DB": "authlab"},
        "postgres", "-c", "listen_addresses=127.0.0.1",
        options=["--tmpfs", "/var/lib/postgresql/data:rw,size=256m"],
    )
    service(pod, "inbox", MAIL, {}, "python3", "-c", (HERE / "inbox.py").read_text())
    infra = podman("pod", "inspect", pod, "--format", "{{.InfraContainerID}}")
    auth_port = port(infra, 9999)
    mail_port = port(infra, 8026)
    auth = "http://127.0.0.1:" + auth_port
    for _ in range(60):
        if subprocess.call(
            ["podman", "exec", db, "pg_isready", "-h", "127.0.0.1", "-U", "postgres"],
            stdout=subprocess.DEVNULL,
        ) == 0:
            break
        time.sleep(0.5)
    else:
        raise RuntimeError("Test database did not start")
    podman("exec", db, "psql", "-U", "postgres", "-d", "authlab", "-c", "create schema auth")
    service(pod, "auth", AUTH, {
        "GOTRUE_DB_DRIVER": "postgres",
        "GOTRUE_DB_DATABASE_URL": (
            f"postgres://postgres:{password}@127.0.0.1:5432/authlab?sslmode=disable&search_path=auth"
        ),
        "DB_NAMESPACE": "auth",
        "API_EXTERNAL_URL": auth,
        "GOTRUE_API_HOST": "0.0.0.0",
        "GOTRUE_API_PORT": "9999",
        "GOTRUE_SITE_URL": auth,
        "GOTRUE_URI_ALLOW_LIST": ",".join(config["additional_redirect_urls"]),
        "GOTRUE_DISABLE_SIGNUP": str(not config["enable_signup"]).lower(),
        "GOTRUE_EXTERNAL_EMAIL_ENABLED": str(config["email"]["enabled"]).lower(),
        "GOTRUE_MAILER_AUTOCONFIRM": str(not config["email"]["enable_confirmations"]).lower(),
        "GOTRUE_JWT_SECRET": secrets.token_hex(32),
        "GOTRUE_JWT_AUD": "authenticated",
        "GOTRUE_JWT_DEFAULT_GROUP_NAME": "authenticated",
        "GOTRUE_SMTP_HOST": "127.0.0.1",
        "GOTRUE_SMTP_PORT": "2525",
        "GOTRUE_SMTP_ADMIN_EMAIL": "auth@vaelik.example.test",
        "GOTRUE_SMTP_SENDER_NAME": "Vaelik Lab",
        "GOTRUE_MAILER_URLPATHS_CONFIRMATION": "/verify",
        "GOTRUE_MAILER_URLPATHS_RECOVERY": "/verify",
        "GOTRUE_SMTP_MAX_FREQUENCY": "1s",
        "GOTRUE_RATE_LIMIT_EMAIL_SENT": "200",
        "GOTRUE_PASSWORD_MIN_LENGTH": str(config["minimum_password_length"]),
        "GOTRUE_MAILER_OTP_EXP": str(config["email"]["otp_expiry"]),
        "GOTRUE_MAILER_OTP_LENGTH": str(config["email"]["otp_length"]),
    })
    for _ in range(60):
        try:
            with urlopen(auth + "/health", timeout=1) as response:
                if response.status == 200:
                    return auth_port, mail_port
        except OSError:
            time.sleep(0.5)
    raise RuntimeError("Local Supabase Auth did not start")


def main():
    for image in (DB, MAIL, AUTH):
        if subprocess.call(["podman", "image", "exists", image]):
            podman("pull", image)
    pod = "vaelik-test-" + secrets.token_hex(8)
    identifier = podman(
        "pod", "create", "--name", pod,
        "--publish", "127.0.0.1::9999",
        "--publish", "127.0.0.1::8026",
    )
    try:
        auth, mail = start(pod)
        sdk = ROOT / ".fvm/flutter_sdk/bin/flutter"
        subprocess.run(
            [str(sdk) if sdk.is_file() else "flutter", "test", "--no-pub",
             "--no-version-check", "-r", "expanded", "tool/account_roundtrip_test.dart"],
            cwd=ROOT / "app", check=True, timeout=240,
            env={**os.environ, "VAELIK_TEST_AUTH_PORT": auth, "VAELIK_TEST_MAIL_PORT": mail},
        )
    finally:
        if podman("pod", "inspect", pod, "--format", "{{.Id}}") == identifier:
            podman("pod", "rm", "--force", identifier)


if __name__ == "__main__":
    main()
