from fastapi import FastAPI
from strawberry.fastapi import GraphQLRouter
from schema import Query,Mutation
import strawberry
from fastapi.middleware.cors import CORSMiddleware

schema = strawberry.Schema(query=Query,mutation=Mutation)

graphql_app = GraphQLRouter(schema=schema)

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=['http://localhost:5173'],
    allow_credentials=True,
    allow_headers=['*'],
    allow_methods=['*'],
)

app.include_router(graphql_app,prefix='/graphql')


@app.get("/health")
def health_check():
    return{
        "status"    : "healthy !!",
        "service"   : "graphql sample backend is on",
    }

