import os
import subprocess
import sys
import time
import platform

def run_command(command, cwd=None, shell=False):
    print(f"Running command: {' '.join(command) if isinstance(command, list) else command} in {cwd or 'current directory'}")
    result = subprocess.run(command, cwd=cwd, shell=shell)
    if result.returncode != 0:
        print(f"Command failed with exit code {result.returncode}")
        sys.exit(result.returncode)

def setup_backend(root_dir):
    backend_dir = os.path.join(root_dir, "backend")
    venv_dir = os.path.join(backend_dir, "venv")
    
    # Check if venv exists
    if not os.path.exists(venv_dir):
        print("Creating Python virtual environment in 'backend/venv'...")
        run_command([sys.executable, "-m", "venv", "venv"], cwd=backend_dir)
    
    # Determine pip and python path
    is_windows = platform.system() == "Windows"
    if is_windows:
        pip_path = os.path.join(venv_dir, "Scripts", "pip.exe")
        python_path = os.path.join(venv_dir, "Scripts", "python.exe")
    else:
        pip_path = os.path.join(venv_dir, "bin", "pip")
        python_path = os.path.join(venv_dir, "bin", "python")
        
    print("Installing backend requirements from 'backend/requirements.txt'...")
    run_command([pip_path, "install", "-r", "requirements.txt"], cwd=backend_dir)
    return python_path

def setup_frontend(root_dir):
    frontend_dir = os.path.join(root_dir, "frontend")
    node_modules_dir = os.path.join(frontend_dir, "node_modules")
    
    if not os.path.exists(node_modules_dir):
        print("Installing frontend dependencies (node_modules)...")
        # Check if npm is installed
        try:
            subprocess.run(["npm", "--version"], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        except FileNotFoundError:
            print("Error: 'npm' is not installed or not in your PATH. Please install Node.js and try again.")
            sys.exit(1)
        
        run_command(["npm", "install"], cwd=frontend_dir, shell=platform.system() == "Windows")

def start_services(python_path, root_dir):
    backend_dir = os.path.join(root_dir, "backend")
    frontend_dir = os.path.join(root_dir, "frontend")
    is_windows = platform.system() == "Windows"
    
    print("\nStarting services...")
    
    # Start Backend
    backend_process = subprocess.Popen(
        [python_path, "App.py"],
        cwd=backend_dir,
        stdout=None,
        stderr=None
    )
    print("✓ Flask Backend started.")
    
    # Start Frontend
    frontend_process = subprocess.Popen(
        ["npm", "run", "dev"],
        cwd=frontend_dir,
        shell=is_windows,
        stdout=None,
        stderr=None
    )
    print("✓ Vite Frontend started.")
    
    print("\nBoth services are running!")
    print("Frontend is usually available at: http://localhost:5173")
    print("Backend is running at: http://localhost:5000")
    print("Press Ctrl+C in this terminal to stop both services.")
    
    try:
        while True:
            # Check if either process has died
            if backend_process.poll() is not None:
                print("Backend process terminated.")
                break
            if frontend_process.poll() is not None:
                print("Frontend process terminated.")
                break
            time.sleep(1)
    except KeyboardInterrupt:
        print("\nStopping services...")
    finally:
        # Terminate processes
        backend_process.terminate()
        frontend_process.terminate()
        
        # Wait for them to finish
        try:
            backend_process.wait(timeout=5)
        except subprocess.TimeoutExpired:
            backend_process.kill()
            
        try:
            frontend_process.wait(timeout=5)
        except subprocess.TimeoutExpired:
            frontend_process.kill()
            
        print("Services stopped successfully.")

if __name__ == "__main__":
    root_directory = os.path.dirname(os.path.abspath(__file__))
    python_exe = setup_backend(root_directory)
    setup_frontend(root_directory)
    start_services(python_exe, root_directory)
