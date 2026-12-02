"""
HabitFlow Development Server Launcher.
Starts both the FastAPI backend and the Vite frontend on available local ports.
"""
import os
import socket
import subprocess
import sys
import time

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
SERVER_DIR = os.path.join(BASE_DIR, "server")
CLIENT_DIR = os.path.join(BASE_DIR, "client")


def find_free_port(start_port: int, host: str = "127.0.0.1") -> int:
    """Return start_port if available, otherwise the next unbound TCP port."""
    port = start_port
    while port < start_port + 20:
        with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as sock:
            if sock.connect_ex((host, port)) != 0:
                return port
        port += 1
    return start_port


def main():
    print("=" * 60)
    print("  Starting HabitFlow Full-Stack Application")
    print("=" * 60)

    # 1. Initialize SQLite Database
    print("\n[1/3] Initializing Database...")
    init_cmd = [sys.executable, os.path.join(SERVER_DIR, "init_db.py")]
    subprocess.run(init_cmd, check=True)

    backend_port = find_free_port(8000)
    frontend_port = find_free_port(5173)

    # 2. Start FastAPI Backend
    print(f"\n[2/3] Starting FastAPI Backend on http://127.0.0.1:{backend_port} ...")
    app_dir = os.path.join(SERVER_DIR, "app")
    backend_proc = subprocess.Popen(
        [
            sys.executable,
            "-m",
            "uvicorn",
            "app.main:app",
            "--host",
            "127.0.0.1",
            "--port",
            str(backend_port),
            "--app-dir",
            SERVER_DIR,
            "--reload",
            "--reload-dir",
            app_dir,
        ]
    )

    # 3. Start Vite Client wired to the active backend port
    print(f"\n[3/3] Starting Vite Frontend on http://127.0.0.1:{frontend_port} ...")
    vite_bin = os.path.join(CLIENT_DIR, "node_modules", "vite", "bin", "vite.js")
    frontend_env = os.environ.copy()
    frontend_env["VITE_API_URL"] = f"http://127.0.0.1:{backend_port}/api"
    frontend_proc = subprocess.Popen(
        ["node", vite_bin, "--host", "127.0.0.1", "--port", str(frontend_port)],
        cwd=CLIENT_DIR,
        env=frontend_env,
    )

    print("\n" + "=" * 60)
    print("  HabitFlow is running!")
    print(f"  - Frontend: http://127.0.0.1:{frontend_port}")
    print(f"  - Backend:  http://127.0.0.1:{backend_port}")
    print(f"  - API Docs: http://127.0.0.1:{backend_port}/docs")
    print("=" * 60)
    print("Press Ctrl+C to stop both servers.")

    try:
        while True:
            time.sleep(1)
            if backend_proc.poll() is not None:
                print("Backend process terminated.")
                break
            if frontend_proc.poll() is not None:
                print("Frontend process terminated.")
                break
    except KeyboardInterrupt:
        print("\nShutting down HabitFlow servers...")
    finally:
        backend_proc.terminate()
        frontend_proc.terminate()
        backend_proc.wait()
        frontend_proc.wait()
        print("Servers stopped cleanly.")


if __name__ == "__main__":
    main()
