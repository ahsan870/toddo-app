using TodoApp.Models;

namespace TodoApp.Services;

public class TodoService : ITodoService
{
    private readonly List<Todo> _todos = new();
    private int _nextId = 1;

    public Task<List<Todo>> GetAllTodosAsync()
    {
        return Task.FromResult(_todos.ToList());
    }

    public Task<Todo?> GetTodoByIdAsync(int id)
    {
        var todo = _todos.FirstOrDefault(t => t.Id == id);
        return Task.FromResult(todo);
    }

    public Task<Todo> CreateTodoAsync(CreateTodoRequest request)
    {
        var todo = new Todo
        {
            Id = _nextId++,
            Title = request.Title,
            Description = request.Description,
            IsCompleted = false,
            CreatedAt = DateTime.UtcNow,
            DueDate = request.DueDate,
            DueTime = request.DueTime
        };

        _todos.Add(todo);
        return Task.FromResult(todo);
    }

    public Task<Todo?> UpdateTodoAsync(int id, UpdateTodoRequest request)
    {
        var todo = _todos.FirstOrDefault(t => t.Id == id);
        if (todo == null)
            return Task.FromResult<Todo?>(null);

        if (request.Title != null)
            todo.Title = request.Title;

        if (request.Description != null)
            todo.Description = request.Description;

        if (request.IsCompleted.HasValue)
        {
            todo.IsCompleted = request.IsCompleted.Value;
            todo.CompletedAt = request.IsCompleted.Value ? DateTime.UtcNow : null;
        }

        // Update DueDate if provided
        if (request.DueDate.HasValue)
            todo.DueDate = request.DueDate;
        // Note: We can't distinguish between "not provided" and "set to null" with nullable types
        // For clearing, the frontend should send a specific value or we'd need a different approach

        // Update DueTime if provided
        if (request.DueTime.HasValue)
            todo.DueTime = request.DueTime;
        // If date is set but time is explicitly null (empty string from frontend), clear the time
        else if (request.DueDate.HasValue && request.DueTime == null && todo.DueTime != null)
            todo.DueTime = null; // Clear time when date is updated but time is not provided

        return Task.FromResult<Todo?>(todo);
    }

    public Task<bool> DeleteTodoAsync(int id)
    {
        var todo = _todos.FirstOrDefault(t => t.Id == id);
        if (todo == null)
            return Task.FromResult(false);

        _todos.Remove(todo);
        return Task.FromResult(true);
    }
}

