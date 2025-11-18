using TodoApp.Models;

namespace TodoApp.Services;

public interface ITodoService
{
    Task<List<Todo>> GetAllTodosAsync();
    Task<Todo?> GetTodoByIdAsync(int id);
    Task<Todo> CreateTodoAsync(CreateTodoRequest request);
    Task<Todo?> UpdateTodoAsync(int id, UpdateTodoRequest request);
    Task<bool> DeleteTodoAsync(int id);
}

