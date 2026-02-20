import "./App.css";
import axios from "axios";
import { useEffect, useState } from "react";
import { TodoContext } from "./context/todoContex";
import ShowTodos from "./components/ShowTodos";
import AddTodo from "./components/AddTodo";

function App() {
  const [todos, setTodos] = useState([]);
  const [loading, setLoading] = useState(false);

  async function fetchTodos() {
    setLoading(true);
    try {
      const response = await axios.get("http://localhost:3000/api/todos");
      setTodos(response.data);
    } catch (error) {
      console.error("Error fetching todos:", error);
    } finally {
      setLoading(false);
    }
  }

  async function addTodo(text) {
    try {
      const response = await axios.post("http://localhost:3000/api/create", {
        text,
      });
      setTodos([...todos, response.data.todo]);
    } catch (error) {
      console.error("Error adding todo:", error);
    }
  }

  async function deleteTodo(id) {
    try {
      await axios.delete(`http://localhost:3000/api/todos/${id}`);
      setTodos(todos.filter((todo) => todo._id !== id));
    } catch (error) {
      console.error("Error deleting todo:", error);
    }
  }

  async function updateTodo(id, newText,completed) {
    try {
      const response = await axios.put(
        `http://localhost:3000/api/todos/${id}`,
        {
          text: newText,
          completed: completed
        },
      );
      setTodos(todos.map((todo) => (todo._id === id ? response.data.todo : todo)));
    } catch (error) {
      console.error("Error updating todo:", error);
    }
  }

  useEffect(() => {
    fetchTodos();
  }, []);

  return (
    <div className="min-h-screen bg-linear-to-br from-purple-50 to-blue-50 py-8">
      <div className="max-w-3xl mx-auto px-4">
        <div className="bg-white rounded-2xl shadow-xl overflow-hidden">
          {/* Header */}
          <div className="bg-linear-to-r from-purple-600 to-blue-600 px-6 py-8 text-center">
            <h1 className="text-4xl font-bold text-white mb-2">Todo App</h1>
            <p className="text-purple-100">Organize your tasks efficiently</p>
          </div>

          {/* Main Content */}
          <div className="p-6">
            <TodoContext.Provider
              value={{
                todos,
                setTodos,
                addTodo,
                deleteTodo,
                updateTodo,
                loading,
              }}
            >
              <AddTodo />
              <ShowTodos />
            </TodoContext.Provider>
          </div>

          {/* Footer */}
          <div className="bg-gray-50 px-6 py-4 border-t border-gray-200">
            <p className="text-sm text-gray-600 text-center">
              Total tasks: {todos.length}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;
