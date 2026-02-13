"""
KARY Backend - Python Proxy to Java Spring Boot
This FastAPI server proxies all requests to the Java backend running on port 8002
"""
import subprocess
import threading
import time
import os
import signal
import sys
import httpx
from fastapi import FastAPI, Request, Response, UploadFile, File
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import StreamingResponse
import asyncio

app = FastAPI(title="KARY Backend Proxy")

# CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

JAVA_BACKEND_URL = "http://localhost:8002"
java_process = None

def start_java_backend():
    """Start the Java backend in background on port 8002"""
    global java_process
    
    jar_path = '/app/backend/target/kary-backend-1.0.0.jar'
    
    if not os.path.exists(jar_path):
        print("Building Java backend...")
        subprocess.run(['mvn', 'package', '-DskipTests', '-q'], cwd='/app/backend')
    
    print("Starting Java backend on port 8002...")
    java_process = subprocess.Popen(
        ['java', '-jar', jar_path, '--server.port=8002'],
        cwd='/app/backend',
        stdout=subprocess.PIPE,
        stderr=subprocess.PIPE
    )
    
    # Wait for startup
    time.sleep(10)
    print("Java backend started!")

# Start Java backend in background thread
threading.Thread(target=start_java_backend, daemon=True).start()

@app.on_event("shutdown")
def shutdown_event():
    global java_process
    if java_process:
        java_process.terminate()

@app.api_route("/{path:path}", methods=["GET", "POST", "PUT", "DELETE", "PATCH", "OPTIONS"])
async def proxy(request: Request, path: str):
    """Proxy all requests to Java backend"""
    
    # Build target URL - Java backend expects /api prefix
    target_url = f"{JAVA_BACKEND_URL}/{path}"
    if request.query_params:
        target_url += f"?{request.query_params}"
    
    # Get headers (exclude host)
    headers = {k: v for k, v in request.headers.items() 
               if k.lower() not in ['host', 'content-length']}
    
    # Get body
    body = await request.body()
    
    try:
        async with httpx.AsyncClient(timeout=30.0) as client:
            response = await client.request(
                method=request.method,
                url=target_url,
                headers=headers,
                content=body,
                cookies=request.cookies
            )
            
            # Build response
            excluded_headers = ['content-encoding', 'content-length', 'transfer-encoding']
            response_headers = {k: v for k, v in response.headers.items() 
                              if k.lower() not in excluded_headers}
            
            return Response(
                content=response.content,
                status_code=response.status_code,
                headers=response_headers,
                media_type=response.headers.get('content-type')
            )
    except httpx.ConnectError:
        return Response(
            content='{"detail": "Java backend not ready. Please wait..."}',
            status_code=503,
            media_type="application/json"
        )
    except Exception as e:
        return Response(
            content=f'{{"detail": "Proxy error: {str(e)}"}}',
            status_code=500,
            media_type="application/json"
        )

# Root endpoint
@app.get("/")
async def root():
    return {
        "message": "KARY API Proxy",
        "java_backend": JAVA_BACKEND_URL,
        "status": "running"
    }
