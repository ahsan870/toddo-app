# Todo App - .NET Core

A simple Todo application built with .NET 9 Core Web API and vanilla JavaScript frontend.

## Features

- ✅ Create, Read, Update, and Delete todos
- ✅ Mark todos as complete/incomplete
- ✅ RESTful API
- ✅ In-memory storage (data resets on restart)
- ✅ Dockerized for easy deployment

## Prerequisites

- [.NET 9 SDK](https://dotnet.microsoft.com/download/dotnet/9.0) or later
- OR Docker and Docker Compose (for containerized deployment)

## Installing .NET SDK

### Option 1: Homebrew (Recommended for macOS)

```bash
brew install --cask dotnet-sdk
```

### Option 2: Direct Download

Visit: https://dotnet.microsoft.com/download/dotnet/9.0
Download and install the macOS installer.

### Verify Installation

After installing, verify it works:
```bash
dotnet --version
```

You should see something like: `9.0.xxx`

**Troubleshooting:** If `dotnet` command is not found after installation:
1. Close and reopen your terminal
2. Or run: `source ~/.zshrc` (or `~/.bash_profile` if using bash)
3. Verify PATH includes: `/usr/local/share/dotnet/x64` or `~/.dotnet`

## Getting Started

### Option 1: Run with .NET SDK

1. **Restore dependencies:**
   ```bash
   dotnet restore
   ```

2. **Run the application:**
   ```bash
   dotnet run
   ```

3. **Open your browser:**
   Navigate to `http://localhost:5000`

### Option 2: Run with Docker (Recommended)

#### Using Docker Compose (Easiest)

```bash
# Build and run
docker-compose up --build

# Run in detached mode
docker-compose up -d --build

# View logs
docker-compose logs -f

# Stop the container
docker-compose down
```

#### Using Docker Commands

**Build the Image:**
```bash
docker build -t todo-app:latest .
```

**Run the Container:**
```bash
docker run -d \
  --name todo-app \
  -p 5000:8080 \
  -e ASPNETCORE_ENVIRONMENT=Development \
  todo-app:latest
```

**View Logs:**
```bash
docker logs -f todo-app
```

**Stop and Remove Container:**
```bash
docker stop todo-app
docker rm todo-app
```

The app will be available at `http://localhost:5000`

## Docker Guide

### Dockerfile Details

The Dockerfile uses a **multi-stage build** for optimal image size:

1. **Build Stage**: Uses the full .NET SDK to compile the application
2. **Publish Stage**: Publishes the application with Release configuration
3. **Runtime Stage**: Uses the smaller ASP.NET runtime image (no SDK)

This results in a much smaller final image (~200MB vs ~1GB).

### Port Configuration

- **Container Port**: 8080 (internal)
- **Host Port**: 5000 (external, mapped in docker-compose.yml)

To change the host port, modify the port mapping in `docker-compose.yml`:
```yaml
ports:
  - "YOUR_PORT:8080"
```

### Environment Variables

You can set environment variables when running the container:

```bash
docker run -d \
  --name todo-app \
  -p 5000:8080 \
  -e ASPNETCORE_ENVIRONMENT=Production \
  -e ASPNETCORE_URLS=http://+:8080 \
  todo-app:latest
```

### Development vs Production

**Development Mode:**
- Swagger UI enabled
- More verbose logging
- Hot reload capabilities (if using volume mounts)

**Production Mode:**
- Swagger UI disabled
- Optimized performance
- Minimal logging

### Building for Production

```bash
# Build with production optimizations
docker build -t todo-app:prod --target final .

# Run in production mode
docker run -d \
  --name todo-app-prod \
  -p 5000:8080 \
  -e ASPNETCORE_ENVIRONMENT=Production \
  todo-app:prod
```

### Docker Troubleshooting

**Container won't start:**
```bash
docker logs todo-app
```

**Port already in use:**
Change the port mapping in `docker-compose.yml`:
```yaml
ports:
  - "5001:8080"  # Use port 5001 instead
```

**Permission issues:**
The Dockerfile creates a non-root user for security. If you encounter permission issues, check the Dockerfile user configuration.

**Build fails:**
Ensure you're in the project root directory and all files are present:
```bash
ls -la
# Should see TodoApp.csproj, Program.cs, etc.
```

### Cleanup Docker Resources

```bash
# Stop and remove containers
docker-compose down

# Remove image
docker rmi todo-app:latest

# Remove all unused Docker resources
docker system prune -a
```

## API Endpoints

- `GET /api/todos` - Get all todos
- `GET /api/todos/{id}` - Get a specific todo
- `POST /api/todos` - Create a new todo
- `PUT /api/todos/{id}` - Update a todo
- `DELETE /api/todos/{id}` - Delete a todo

**Swagger UI:** Available at `http://localhost:5000/swagger` (in Development mode)

## Project Structure

```
todo-app/
├── Controllers/
│   └── TodosController.cs    # API endpoints
├── Models/
│   ├── Todo.cs                # Todo entity
│   ├── CreateTodoRequest.cs   # Request model for creating todos
│   └── UpdateTodoRequest.cs   # Request model for updating todos
├── Services/
│   ├── ITodoService.cs        # Todo service interface
│   └── TodoService.cs         # Todo service implementation
├── wwwroot/
│   ├── index.html             # Frontend HTML
│   ├── styles.css             # Frontend styles
│   └── app.js                 # Frontend JavaScript
├── Program.cs                 # Application entry point
├── TodoApp.csproj            # Project file
├── Dockerfile                 # Docker image definition
├── docker-compose.yml         # Docker Compose configuration
└── .dockerignore              # Docker ignore file
```

## Development

The app uses in-memory storage, so todos will be lost when the application restarts. This is perfect for POC purposes.

### For Production Use

You would typically:
- Add a database (SQL Server, PostgreSQL, etc.)
- Add authentication/authorization
- Add proper error handling and logging
- Add unit tests
- Configure persistent storage

## License

This is a proof-of-concept project for demonstration purposes.
