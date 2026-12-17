import { gql } from '@apollo/client'

export const UPDATE_TASK = gql`
  mutation UpdateTask($id: Int!, $name: String!, $completed: Boolean!) {
    updateTask(id: $id, name: $name, completed: $completed) {
      id
      name
      completed
    }
  }
`
export const CREATE_TASK = gql`
  mutation CreateTask($name : String!,$completed : Boolean!){
    createTask(name : $name , completed : $completed){
      id
      name
      completed
    }
  }
`

export const DELETE_TASK = gql`
  mutation DeleteTask($id: Int!) {
    deleteTask(id: $id) {
      success
      deletedId
      message
    }
  }
`