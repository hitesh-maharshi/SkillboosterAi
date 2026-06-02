from fastapi import FastAPI
from router import routers  # import your routers
import py_eureka_client.eureka_client as eureka_client

app = FastAPI()

app.include_router(routers.router)
@app.on_event("startup")
async def startup_event():

    await eureka_client.init_async(
        eureka_server="http://localhost:8761/eureka",
        app_name="NOTES-SERVICE",
        instance_port=9090,
        instance_ip="127.0.0.1",
        instance_host="localhost"
    )

@app.get("/")
def home():
    return {"message": "Notes Service Running"}
# include routers



