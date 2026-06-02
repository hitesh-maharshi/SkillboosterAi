from fastapi import FastAPI
from router.routers import router
import py_eureka_client.eureka_client as eureka_client

app = FastAPI()

app.include_router(router)
@app.on_event("startup")
async def startup_event():

    await eureka_client.init_async(
        eureka_server="http://localhost:8761/eureka",
        app_name="MOCK-INTERVIEW-SERVICE",
        instance_port=9091,
        instance_ip="127.0.0.1",
        instance_host="localhost"
    )

@app.get("/h")
def home():
    return {"message": "Mock Interview Running"}

