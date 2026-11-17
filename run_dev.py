"""
HabitFlow Development Server Launcher.
Starts both the FastAPI backend (port 8000) and the Vite frontend (port 5173).
"""
import subprocess
import sys
import os
import time

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
SERVER_DIR = os.path.join(BASE_DIR, "server")
CLIENT_DIR = os.path.join(BASE_DIR, "client")


def main():
    print("=" * 60)
    print("  Starting HabitFlow Full-Stack Application")
    print("=" * 60)

    # 1. Initialize SQLite Database
    print("\n[1/3] Initializing Database...")
    init_cmd = [sys.executable, os.path.join(SERVER_DIR, "init_db.py")]
    subprocess.run(init_cmd, check=True)

    # 2. Start FastAPI Backend
    print("\n[2/3] Starting FastAPI Backend on http://127.0.0.1:8000 ...")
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
            "8000",
            "--app-dir",
            SERVER_DIR,
            "--reload",
            "--reload-dir",
            app_dir,
        ]
    )

    # 3. Start Vite Client
    print("\n[3/3] Starting Vite Frontend on http://127.0.0.1:5173 ...")
    vite_bin = os.path.join(CLIENT_DIR, "node_modules", "vite", "bin", "vite.js")
    frontend_proc = subprocess.Popen(
        ["node", vite_bin, "--host", "127.0.0.1", "--port", "5173"],
        cwd=CLIENT_DIR,
    )

    print("\n" + "=" * 60)
    print("  🚀 HabitFlow is running!")
    print("  - Frontend: http://127.0.0.1:5173")
    print("  - Backend:  http://127.0.0.1:8000")
    print("  - API Docs: http://127.0.0.1:8000/docs")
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

