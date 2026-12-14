#!/usr/bin/env python3
"""Deploy booking-api/google-apps-script.gs to Google Apps Script. Standard
library only; needs Node, for clasp (Google's Apps Script command line tool).

    CLASPRC_JSON="$(cat ~/.clasprc.json)" python3 .github/scripts/deploy_booking.py
    CLASPRC_JSON="$(cat ~/.clasprc.json)" python3 .github/scripts/deploy_booking.py --retire <ID or /exec URL>

.github/workflows/booking-deploy.yml runs it whenever the script changes on
main. It replaces the code in the Apps Script project, saves that as a new
version, and moves the site's deployment (the /exec URL in contact.html's
data-api) to it, so the URL stays the same. check_booking.py then confirms the
live backend runs this code.

Every other deployment of the project moves to the same version too, keeping
its URL and its description, and must then answer with this code. Each one is
an /exec URL of its own that may still be in use somewhere; left alone, it
would keep running the code it was given, old mistakes and all.

--retire deletes one old deployment of the project instead, and deploys
nothing. It refuses the site's deployment and the editor's test deployment,
and checks the site's deployment is still there afterwards. A deleted
deployment cannot be brought back: its URL stops working for good, so move
anything that still uses it first.

The run log of a public repository is public, so the log shows deployment IDs
shortened and leaves descriptions out.

It signs in with the CLASPRC_JSON secret: the ~/.clasprc.json that
`clasp login` writes. Setup: booking-api/README.md, "Automatic deploys".
"""

import argparse
import contextlib
import json
import os
import re
import shutil
import subprocess
import sys
import tempfile
import time
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import check_booking  # noqa: E402

ROOT = check_booking.ROOT
CODE = ROOT / "booking-api" / "google-apps-script.gs"
MANIFEST = ROOT / "booking-api" / "appsscript.json"
# The "Sviatoslav Booking Widget" project: script.google.com/d/<this>/edit
SCRIPT_ID = "1cBdtPiAxbNJ-XwSyOBLTPgOzDU-NAQ1kVYj2SMCmkDyMn8-r6a7ZnMpA"
CLASP = "@google/clasp@3.4.1"
SETUP = "booking-api/README.md, \"Automatic deploys\""
DEPLOYMENT = re.compile(r"AKfyc[\w-]{20,}")
# What a deploy writes into a deployment's description: "<VERSION> from GitHub <commit>".
STAMP = re.compile(r"\s*\(?\b[0-9a-f]{12} from GitHub \w+\)?\s*$")

# What a failure usually means, in words that say what to do.
HINTS = [
    ("has not enabled the Apps Script API",
     "Turn on the Google Apps Script API at https://script.google.com/home/usersettings, then run this again."),
    ("invalid_grant",
     "The saved Google sign-in no longer works (revoked, expired or from another account). Run `clasp login` "
     f"again and replace the CLASPRC_JSON secret ({SETUP})."),
    ("No credentials found",
     f"The CLASPRC_JSON secret does not hold a clasp sign-in. Paste the whole of ~/.clasprc.json into it ({SETUP})."),
    ("Requested entity was not found",
     f"Google cannot find the project or the deployment. Check SCRIPT_ID in {Path(__file__).name} and the "
     "data-api URL in contact.html."),
    ("does not have permission",
     "The signed-in Google account cannot edit this project. Sign in to clasp as the project's owner."),
]


def in_actions():
    return os.environ.get("GITHUB_ACTIONS") == "true"


def fail(message):
    if in_actions():
        print(f"::error::{message}")
    sys.exit(f"deploy failed: {message}")


def warn(message):
    print(f"::warning::{message}" if in_actions() else f"warning: {message}")


def short(deployment):
    return deployment[:12] + "…"


def redact(text):
    return DEPLOYMENT.sub(lambda m: short(m.group(0)), text)


def deployment_id():
    api, _tz = check_booking.widget()
    m = re.search(r"/macros/s/([\w-]+)/exec", api)
    if not m:
        fail(f"cannot find the deployment id in the data-api URL in {check_booking.PAGE}: {api}")
    return m.group(1)


def credentials():
    saved = os.environ.get("CLASPRC_JSON", "").strip()
    if not saved:
        fail(f"the CLASPRC_JSON secret is not set, so the backend cannot be deployed automatically. Set it up "
             f"once as described in {SETUP}, or deploy by hand from the Apps Script editor.")
    try:
        json.loads(saved)
    except json.JSONDecodeError:
        fail("the CLASPRC_JSON secret is not valid JSON. Paste the whole of ~/.clasprc.json into it.")
    if not shutil.which("npx"):
        fail("npx (Node) is not installed.")
    return saved


@contextlib.contextmanager
def project():
    """A temporary clasp project folder for SCRIPT_ID holding this repo's code,
    and the sign-in file, deleted afterwards."""
    saved = credentials()
    with tempfile.TemporaryDirectory() as work:
        work = Path(work)
        auth = work / "clasprc.json"
        auth.write_text(saved, encoding="utf-8")
        auth.chmod(0o600)
        folder = work / "project"
        folder.mkdir()
        # Keep the editor's file name: the project holds one file called Code.
        shutil.copyfile(CODE, folder / "Code.gs")
        shutil.copyfile(MANIFEST, folder / "appsscript.json")
        (folder / ".clasp.json").write_text(json.dumps({"scriptId": SCRIPT_ID, "rootDir": "."}), encoding="utf-8")
        yield folder, auth


def clasp(folder, auth, *args, quiet=False, echo=None):
    """Run clasp and return what it printed. quiet: keep its normal output out
    of the log (failures still show it). echo: what to log as the command."""
    command = next(a for a in args if not a.startswith("-"))
    print("$ clasp", redact(echo or " ".join(args)), flush=True)
    r = subprocess.run(["npx", "--yes", CLASP, "-A", str(auth), *args], cwd=folder, capture_output=True, text=True)
    everything = (r.stdout + r.stderr).strip()
    shown = everything if r.returncode or not quiet else r.stderr.strip()
    if shown:
        print(redact(shown))
    if r.returncode:
        hint = next((h for needle, h in HINTS if needle in everything), "See the output above.")
        fail(f"clasp {command} failed. {hint}")
    return r.stdout


def deployments(folder, auth):
    """The project's deployments: {id: (version number, description)}. The
    editor's test deployment has no version number: it always runs the latest
    saved code."""
    out = clasp(folder, auth, "--json", "list-deployments", quiet=True)
    try:
        listed = json.loads(out[out.index("["):])
    except ValueError:
        listed = None
    if not isinstance(listed, list) or not all(isinstance(d, dict) for d in listed):
        fail("cannot read the list of deployments clasp printed.")
    return {d["deploymentId"]: (d.get("versionNumber"), d.get("description") or "")
            for d in listed if d.get("deploymentId")}


def show(listed, notes):
    print("Deployments of the project:")
    for d, (v, _) in listed.items():
        print(f"  {short(d)} {'@' + str(v) if v else 'test (HEAD)'}{notes.get(d, '')}")


def answers(deployment, version):
    """Which version of the code the deployment's /exec URL says it runs: the
    version, a check_booking.Problem when it gives no data, or another version.
    Asks twice if need be, as a moved deployment can take a moment to switch."""
    api = f"https://script.google.com/macros/s/{deployment}/exec"
    for wait in (0, 20):
        time.sleep(wait)
        try:
            reply = check_booking.ask(api, action="health")
            got = reply.get("version") if isinstance(reply, dict) else None
        except check_booking.Problem as e:
            got = e
        if got == version:
            break
    return got


def deploy():
    live = deployment_id()
    version = check_booking.stamp_backend_version.find(CODE.read_text(encoding="utf-8")).group(1)
    sha = os.environ.get("GITHUB_SHA", "")[:7] or "local"
    stamp = f"{version} from GitHub {sha}"

    with project() as (folder, auth):
        clasp(folder, auth, "push", "--force")
        clasp(folder, auth, "update-deployment", live, "--description", stamp)

        listed = deployments(folder, auth)
        current = listed.get(live, (None, ""))[0]
        if not current:
            fail(f"the site's deployment {short(live)} is not listed with a version after moving it.")
        behind = [d for d, (v, _) in listed.items() if v and v != current]
        for d in behind:
            label = STAMP.sub("", listed[d][1]).strip()
            clasp(folder, auth, "update-deployment", d, "--versionNumber", str(current),
                  "--description", f"{label} ({stamp})" if label else stamp,
                  echo=f"update-deployment {d} --versionNumber {current}")
        if behind:
            listed = deployments(folder, auth)
        show(listed, {live: "  the site's"})
        stale = [short(d) for d, (v, _) in listed.items() if v and v != current]
        if stale:
            fail(f"{', '.join(stale)} still on an older version after moving to @{current}.")

    others = [d for d, (v, _) in listed.items() if v and d != live]
    wrong = []
    for d in others:
        got = answers(d, version)
        if got == version:
            print(f"  {short(d)} answers with version {version}")
        elif isinstance(got, check_booking.Problem):
            warn(f"{short(d)} is on @{current} but gives no data, so it cannot be checked: {got}")
        else:
            wrong.append(f"{short(d)} answers with version {got}")
    if wrong:
        fail(f"moved to @{current}, but {'; '.join(wrong)}, not {version}.")

    also = f" {len(others)} other deployment(s) of the project run it too." if others else ""
    print(f"ok: deployment {short(live)} now runs version {version} ({stamp}).{also}")


def retire(given):
    m = re.search(r"/macros/s/([\w-]+)", given)
    old = m.group(1) if m else given.strip()
    if not DEPLOYMENT.fullmatch(old):
        fail(f"{given!r} is not a deployment ID. Copy it from the old URL: "
             "https://script.google.com/macros/s/<ID>/exec")
    live = deployment_id()
    if old == live:
        fail(f"{short(old)} is the deployment the site uses (data-api in {check_booking.PAGE}). Nothing deleted.")

    with project() as (folder, auth):
        before = deployments(folder, auth)
        show(before, {live: "  the site's", old: "  to delete"})
        if live not in before:
            fail(f"the site's deployment {short(live)} is not in this project, so this may be the wrong project. "
                 "Nothing deleted.")
        if old not in before:
            warn(f"{short(old)} is not a deployment of this project: deleted already, or it belongs to another "
                 "project. Nothing deleted.")
            return
        if before[old][0] is None:
            fail(f"{short(old)} is the editor's test deployment, which cannot be deleted. Nothing deleted.")

        clasp(folder, auth, "delete-deployment", old)

        after = deployments(folder, auth)
        if old in after:
            fail(f"{short(old)} is still listed after deleting it.")
        if live not in after:
            fail(f"the site's deployment {short(live)} is no longer listed. Check Deploy → Manage deployments "
                 "in the Apps Script editor.")

    print(f"ok: deleted {short(old)}; its URL no longer works. The site's deployment {short(live)} is untouched.")


def main():
    parser = argparse.ArgumentParser(description="Deploy the booking backend to Google Apps Script.")
    parser.add_argument("--retire", metavar="ID_OR_URL",
                        help="instead of deploying, delete this old deployment (never the site's)")
    args = parser.parse_args()
    if args.retire is None:
        deploy()
    else:
        retire(args.retire)


if __name__ == "__main__":
    main()
