#!/usr/bin/env python3
"""
KARY Backend Launcher
This script launches the Java Spring Boot backend.
It acts as a wrapper for the supervisor which expects a Python uvicorn server.
"""
import subprocess
import sys
import os
import signal

def main():
    # Set Java home if needed
    java_home = os.environ.get('JAVA_HOME', '/usr/lib/jvm/java-17-openjdk-arm64')
    os.environ['JAVA_HOME'] = java_home
    
    # Path to the JAR file
    jar_path = '/app/backend/target/kary-backend-1.0.0.jar'
    
    # Check if JAR exists
    if not os.path.exists(jar_path):
        print("JAR file not found. Building...")
        build_result = subprocess.run(
            ['mvn', 'package', '-DskipTests', '-q'],
            cwd='/app/backend',
            capture_output=True
        )
        if build_result.returncode != 0:
            print(f"Build failed: {build_result.stderr.decode()}")
            sys.exit(1)
    
    # Start the Java application
    print("Starting KARY Java Backend...")
    process = subprocess.Popen(
        ['java', '-jar', jar_path],
        cwd='/app/backend',
        stdout=sys.stdout,
        stderr=sys.stderr
    )
    
    def signal_handler(signum, frame):
        print("Shutting down...")
        process.terminate()
        process.wait()
        sys.exit(0)
    
    signal.signal(signal.SIGTERM, signal_handler)
    signal.signal(signal.SIGINT, signal_handler)
    
    # Wait for the process
    process.wait()

if __name__ == '__main__':
    main()
