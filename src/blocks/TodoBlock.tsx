import { ListTodo, Plus, X } from "lucide-react";
import { useState, type FormEvent } from "react";
import EmptyState from "../components/EmptyState";
import { newId, type AppData } from "../game/data";
import { TODO_XP } from "../game/rules";
import { act, updateData, useData } from "../store/dataStore";
import { showToast } from "../store/uiStore";
import { defineBlock } from "./defineBlock";

type Todo = AppData["todos"][number];

function changeTodo(id: string, change: Partial<Todo>) {
  return (data: AppData): AppData => ({
    ...data,
    todos: data.todos.map((todo) => (todo.id === id ? { ...todo, ...change } : todo)),
  });
}

function setDone(todo: Todo, done: boolean) {
  const undone = changeTodo(todo.id, { doneAt: null });
  if (done) act(todo.text, changeTodo(todo.id, { doneAt: Date.now() }), undone);
  else updateData(undone);
}

function removeTodo(todo: Todo) {
  updateData((data) => ({ ...data, todos: data.todos.filter((t) => t.id !== todo.id) }));
  showToast("To-do removed", todo.text, () =>
    updateData((data) => ({ ...data, todos: [...data.todos, todo] })),
  );
}

// Finished to-dos are hidden, not deleted, so they keep their XP.
function clearDone() {
  updateData((data) => ({
    ...data,
    todos: data.todos.map((todo) => (todo.doneAt === null ? todo : { ...todo, cleared: true })),
  }));
}

function TodoBlock() {
  const todos = useData((data) => data.todos).filter((todo) => !todo.cleared);
  const [text, setText] = useState("");
  const open = todos.filter((todo) => todo.doneAt === null);
  const done = todos.filter((todo) => todo.doneAt !== null);

  function handleAdd(event: FormEvent) {
    event.preventDefault();
    if (!text.trim()) return;
    const todo: Todo = { id: newId(), text: text.trim(), doneAt: null, cleared: false };
    updateData((data) => ({ ...data, todos: [...data.todos, todo] }));
    setText("");
  }

  return (
    <>
      <form className="add-form" onSubmit={handleAdd}>
        <input aria-label="New to-do" placeholder="Add a to-do" maxLength={200} value={text} onChange={(e) => setText(e.target.value)} />
        <button className="button button-accent" aria-label="Add to-do">
          <Plus aria-hidden />
        </button>
      </form>

      {open.length === 0 && (
        <EmptyState icon="check" title={done.length > 0 ? "All done!" : "Nothing on your plate"}>
          <p>Each to-do you finish is worth {TODO_XP} XP.</p>
        </EmptyState>
      )}

      {todos.length > 0 && (
        <ul className="rows">
          {[...open, ...done].map((todo) => (
            <li key={todo.id}>
              <label className="check-row grow" data-done={todo.doneAt !== null}>
                <input
                  type="checkbox"
                  checked={todo.doneAt !== null}
                  onChange={(e) => setDone(todo, e.target.checked)}
                />
                <span>{todo.text}</span>
              </label>
              {todo.doneAt === null && (
                <button className="icon-button" aria-label={`Remove ${todo.text}`} onClick={() => removeTodo(todo)}>
                  <X aria-hidden />
                </button>
              )}
            </li>
          ))}
        </ul>
      )}

      {done.length > 0 && (
        <button className="button" onClick={clearDone}>
          Clear {done.length} done
        </button>
      )}
    </>
  );
}

export default defineBlock({
  name: "To-do list",
  description: "Small tasks, small XP",
  icon: ListTodo,
  defaultSize: "small",
  Component: TodoBlock,
});
