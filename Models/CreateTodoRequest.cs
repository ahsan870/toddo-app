namespace TodoApp.Models;

public class CreateTodoRequest
{
    public string Title { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
    public DateTime? DueDate { get; set; }
    public TimeSpan? DueTime { get; set; }
}

