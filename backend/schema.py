import strawberry
from models import Task,User

tasks = [
    Task(id=1, name='get sleep', completed=True),
    Task(id=2, name='learn graphql', completed=True),
    Task(id=3, name='time management', completed=True),
]

users = [
    User(
        id=1,
        name="Goutham",
        tasks=[
            Task(id=1, name="Learn GraphQL", completed=True),
            Task(id=2, name="Build TaskFlow", completed=False)
        ]
    ), 
    User(
        id=2,
        name="Sandeep",
        tasks=[
            Task(id=3, name="Learn React", completed=False)
        ]
    )
]

@strawberry.type
class DeleteTaskPayload:
    success : bool
    deleted_id : int|None = None
    message : str|None = None

@strawberry.type
class Query:

    @strawberry.field
    def get_tasks(self) -> list[Task]:
        return tasks

    @strawberry.field
    def get_task(self, id: int) -> Task | None:
        return next((t for t in tasks if t.id == id),None)

    @strawberry.field
    def get_users(self) -> list[User]:
        return users


@strawberry.type
class Mutation:
    @strawberry.mutation
    def create_task(self, name : str,completed : bool=False) -> Task:
        tasks.append(Task(name= name,id=len(tasks)+1,completed=completed))
        return tasks[-1]

    @strawberry.mutation
    def update_task(self,id:int,name:str,completed:bool) -> Task|None:
        task = next((t for t in tasks if t.id == id), None)
        if task is None:
            return None
        task.name = name
        task.completed = completed
        return task

    @strawberry.mutation
    def delete_task(self,id : int) -> DeleteTaskPayload:
        t = next((task for task in tasks if task.id == id) , None)
        if t is None:
            return DeleteTaskPayload(success=False,message="task not found")
        tasks.remove(t)
        return DeleteTaskPayload(success=True,message="element successfully removed",deleted_id=id)

    