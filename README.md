# SnippetsVault Frontend

This repository contains the frontend application for SnippetsVault, built with Angular and Docker.

## Project Overview

SnippetsVault is a web application for storing and managing code snippets. This repository contains the frontend part of the application, built with:

- Angular 20.1.1
- TailwindCSS
- Docker for development environment

## Project Structure

- `angular/` - Contains the Angular application
- `.docker/` - Contains Docker configuration files
- `docker-compose.dev.yml` - Docker Compose configuration for development

## Development Setup

### Using Docker (Recommended)

1. Make sure you have Docker and Docker Compose installed on your machine.

2. Clone this repository:
   ```bash
   git clone <repository-url>
   cd snippetsvault_front
   ```

3. Start the development environment:
   ```bash
   docker-compose -f docker-compose.dev.yml up -d
   ```

4. The application will be available at `http://localhost:4200/`.

5. To run Angular CLI commands inside the container:
   ```bash
   docker exec -it snippetsvault_front ng <command>
   ```

6. To stop the development environment:
   ```bash
   docker-compose -f docker-compose.dev.yml down
   ```

### Without Docker (Direct Development)

If you prefer to develop without Docker, you can use the Angular CLI directly:

1. Make sure you have Node.js and npm installed on your machine.

2. Navigate to the Angular application directory:
   ```bash
   cd angular
   ```

3. Install dependencies:
   ```bash
   npm install
   ```

4. Start the development server:
   ```bash
   ng serve
   ```

5. The application will be available at `http://localhost:4200/`.

For more detailed information about Angular development, refer to the [Angular README](./angular/README.md).

## Building for Production

To build the application for production:

```bash
# Using Docker
docker exec -it snippetsvault_front ng build --prod

# Without Docker
cd angular
ng build --prod
```

The build artifacts will be stored in the `angular/dist/` directory.

## Technologies

- **Angular**: A platform for building mobile and desktop web applications
- **TailwindCSS**: A utility-first CSS framework
- **Docker**: For containerization and consistent development environments