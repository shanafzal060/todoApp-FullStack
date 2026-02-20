import { createContext } from "react";

export const TodoContext = createContext({
  todos: [],
  setTodos: () => {},
  addTodo: () => {},
  deleteTodo: () => {},
  updateTodo: () => {},
  loading: false,
});
