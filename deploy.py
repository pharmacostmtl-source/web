import os
import re
import subprocess
import sys
from datetime import datetime
from pathlib import Path
from typing import Optional, Dict, List


REPO_URL_INPUT = "@https://github.com/pharmacostmtl-source/web.git"


def print_info(message: str) -> None:
    print(f"[deploy] {message}")


def read_dotenv(dotenv_path: Path) -> Dict[str, str]:
    env: Dict[str, str] = {}
    if not dotenv_path.exists():
        return env
    for raw_line in dotenv_path.read_text(encoding="utf-8").splitlines():
        line = raw_line.strip()
        if not line or line.startswith("#"):
            continue
        if "=" not in line:
            continue
        key, value = line.split("=", 1)
        key = key.strip()
        value = value.strip()
        if (value.startswith("\"") and value.endswith("\"")) or (
            value.startswith("'") and value.endswith("'")
        ):
            value = value[1:-1]
        env[key] = value
    return env


def get_github_token() -> str:
    token = os.environ.get("GITHUB_TOKEN")
    if token:
        return token
    env_file = Path(".env")
    env = read_dotenv(env_file)
    token = env.get("GITHUB_TOKEN")
    if token:
        return token
    raise RuntimeError(
        "GITHUB_TOKEN introuvable. Définissez la variable d'environnement ou ajoutez-la dans .env"
    )


def run_git(args: List[str], cwd: Optional[Path] = None, check: bool = True) -> subprocess.CompletedProcess:
    cmd = ["git", *args]
    return subprocess.run(
        cmd,
        cwd=cwd,
        check=check,
        text=True,
        capture_output=True,
    )


def git_config_ensure_identity() -> None:
    # Ensure user.name and user.email are set locally
    try:
        run_git(["config", "--get", "user.email"], check=True)
    except subprocess.CalledProcessError:
        run_git(["config", "user.email", "deploy-bot@example.com"]) 
    try:
        run_git(["config", "--get", "user.name"], check=True)
    except subprocess.CalledProcessError:
        run_git(["config", "user.name", "Deploy Bot"]) 


def ensure_repo_initialized() -> None:
    if not (Path(".git").exists() and Path(".git").is_dir()):
        print_info("Initialisation du dépôt Git…")
        # Initialize repository, prefer main as default branch
        try:
            run_git(["init", "-b", "main"])  # Git >= 2.28
        except subprocess.CalledProcessError:
            # Fallback for older Git versions
            run_git(["init"]) 
    git_config_ensure_identity()


def sanitize_repo_url(url: str) -> str:
    url = url.strip()
    # Accept accidental leading '@'
    if url.startswith("@"):
        url = url[1:]
    return url


def set_origin_urls(fetch_url: str, push_url: Optional[str] = None) -> None:
    # Ensure origin exists with fetch URL (clean, without token)
    try:
        existing = run_git(["remote", "get-url", "origin"], check=True)
        current_url = existing.stdout.strip()
        if current_url != fetch_url:
            run_git(["remote", "set-url", "origin", fetch_url])
    except subprocess.CalledProcessError:
        run_git(["remote", "add", "origin", fetch_url])
    # Optionally set a push URL (can contain token)
    if push_url is not None:
        run_git(["remote", "set-url", "--push", "origin", push_url])


def clear_push_url() -> None:
    # Reset push URL to match fetch URL (removes token from local config)
    try:
        fetch_url = run_git(["remote", "get-url", "origin"], check=True).stdout.strip()
        run_git(["remote", "set-url", "--push", "origin", fetch_url])
    except subprocess.CalledProcessError:
        pass


def get_current_branch() -> Optional[str]:
    try:
        out = run_git(["rev-parse", "--abbrev-ref", "HEAD"], check=True)
        branch = out.stdout.strip()
        if branch and branch != "HEAD":
            return branch
        return None
    except subprocess.CalledProcessError:
        return None


def ensure_branch(branch: str) -> None:
    # Create branch if it doesn't exist yet
    try:
        run_git(["rev-parse", "--verify", branch], check=True)
    except subprocess.CalledProcessError:
        # If no commits yet, 'git checkout -b' might fail; we'll let push -u create it
        pass


def commit_all_changes() -> None:
    run_git(["add", "-A"]) 
    timestamp = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
    message = f"Deploy: {timestamp}"
    # Allow empty commit so that push always has something to do
    try:
        run_git(["commit", "-m", message, "--allow-empty"])
    except subprocess.CalledProcessError as e:
        # Show stderr if commit fails for unexpected reasons
        print_info(f"Avertissement: échec du commit: {e.stderr.strip() if e.stderr else e}")


def build_token_push_url(repo_url: str, token: str) -> str:
    # Insert token into HTTPS URL: https://<token>@github.com/owner/repo.git
    if not repo_url.startswith("https://"):
        raise ValueError("L'URL du dépôt doit être en HTTPS")
    return re.sub(r"^https://", f"https://{token}@", repo_url)


def main() -> int:
    cwd = Path.cwd()
    print_info(f"Répertoire: {cwd}")
    repo_url = sanitize_repo_url(REPO_URL_INPUT)
    print_info(f"Dépôt distant: {repo_url}")

    try:
        token = get_github_token()
    except Exception as e:
        print_info(str(e))
        return 1

    ensure_repo_initialized()

    fetch_url = repo_url
    push_url = build_token_push_url(repo_url, token)
    # Configure remotes
    set_origin_urls(fetch_url=fetch_url, push_url=push_url)

    # Determine branch to push
    branch = get_current_branch() or "main"
    ensure_branch(branch)

    # Commit everything and force push
    commit_all_changes()

    print_info(f"Push forcé vers origin/{branch}…")
    try:
        run_git(["push", "-u", "origin", branch, "--force"], check=True)
        print_info("Déploiement terminé avec succès.")
        return 0
    except subprocess.CalledProcessError as e:
        print_info("Échec du déploiement.")
        if e.stderr:
            sys.stderr.write(e.stderr)
        return e.returncode or 1
    finally:
        # Clean up push URL so the token isn't stored in git config
        clear_push_url()


if __name__ == "__main__":
    raise SystemExit(main())


