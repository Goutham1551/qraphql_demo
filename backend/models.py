import strawberry

@strawberry.type
class Task:
    id : int
    name : str
    completed : bool


@strawberry.type
class User:
    id : int
    name : str
    tasks : list[Task]