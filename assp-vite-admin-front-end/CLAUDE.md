# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

ASSP NEXT is a Vue 3 + TypeScript enterprise management system built with Vite. It's a **micro-frontend application** using the WuJie framework, designed as the main application that can host sub-applications.

- **Framework**: Vue 3.4.27 with Composition API
- **Build Tool**: Vite 5.2.12
- **Package Manager**: pnpm (required)
- **UI Library**: Element Plus 2.7.3
- **State Management**: Pinia 2.1.7
- **Micro-Frontend**: WuJie Vue3 1.0.22

## Development Commands

### Prerequisites
- Node.js 18.x+
- pnpm package manager
- nginx (required for cross-origin support in micro-frontend architecture)

### Common Commands

**Development Server:**
```bash
pnpm dev          # Windows
pnpm dev:mac      # macOS
```

**Production Build:**
```bash
pnpm build        # Windows (with TypeScript checking)
pnpm build:mac    # macOS
pnpm build:fast   # Fast build without TypeScript checking
```

**Code Quality:**
```bash
pnpm lint:eslint    # Fix JavaScript/TypeScript issues
pnpm lint:prettier  # Format code
pnpm lint:stylelint # Fix CSS/SCSS issues
pnpm vue-tsc        # TypeScript type checking only
```

**Package Management:**
```bash
pnpm install           # Install dependencies
pnpm module:update     # Update dependencies
pnpm module:reinstall  # Reinstall all dependencies
```

**Code Generation:**
```bash
pnpm template  # Generate code templates using Plop
pnpm curd      # Generate CRUD pages using @oppein/easy-curd
```

### nginx Setup (Required)

The project requires nginx for development proxy due to micro-frontend architecture:

```bash
# Install nginx (macOS)
brew install nginx

# Edit config file
vi /opt/homebrew/etc/nginx/nginx.conf

# Start nginx
nginx
```

Configure nginx.conf with CORS headers for cross-origin support.

## Architecture

### Directory Structure

- **`/src/`** - Main application source code
  - `views/` - Business pages and modules
  - `router/` - Route configuration
  - `store/` - Pinia state management
  - `api/` - API service layer
  - `utils/` - Utility functions
  - `components/` - Shared components

- **`/library/`** - Internal component library
  - `components/` - Reusable UI components (VabXxx naming)
  - `layouts/` - Layout components
  - `styles/` - SCSS stylesheets

- **`/mock/`** - Development mock data

### Key Business Modules

- **Electronic Signature** (`elesignature`) - Digital signature management
- **Group Investment** (`groupInvestment`) - Investment project management
- **Store Management** (`store`) - Retail store operations
- **Task Center** (`taskCenter`) - Workflow task management
- **Market Report** (`marketReport`) - Marketing analytics
- **Feishu Component** (`feishuComponent`) - Enterprise communication integration

### Technology Stack

**Core Dependencies:**
- `@oppein/easy-curd` - CRUD generation tools
- `@oppein/feishu-component` - Internal Feishu components
- `@oppein/flow-component-plus` - Workflow components
- `wujie-vue3` - Micro-frontend framework
- `@vueuse/core` - Composition utilities
- `echarts` - Data visualization

**Development Tools:**
- ESLint + Prettier for code formatting
- Stylelint for CSS linting
- TypeScript for type safety
- UnoCSS for atomic CSS

## Code Generation with @oppein/easy-curd

This project uses a custom CRUD generation system. When generating pages:

### Routing Conventions
- vue-router paths use kebab-case
- route names use PascalCase

### Component Conventions
- Internal components use `Vab` prefix
- Business components use `Op` prefix from `@oppein/vue-component-plus`
- All component names in templates use kebab-case

### CRUD Page Generation Rules
Based on `.cursor/rules/easy-curd.mdc`, use these patterns:
- List pages: Include search, pagination, table configuration
- Detail pages: Include form validation, permission control
- Use `@oppein/easy-curd/plop-templates` for code generation
- Follow the field configuration format for form controls

## Authentication & Permissions

- OAuth2 token-based authentication
- UC Permission System for internal permissions
- Route-level permissions with dynamic menu generation
- Role-based access control

## Multi-Environment Support

- Development: `.env.development`
- Test: `.env.test`
- Production: `.env.production`

Use environment-specific build commands for different deployment targets.

## Docker Deployment

```bash
docker-compose up
# Application available at http://localhost:8888
```

## Important Notes

- Always use pnpm for package management
- nginx is required for development due to micro-frontend architecture
- Platform-specific commands exist for Windows and macOS
- Follow the established component naming conventions
- Use the internal component libraries (`@oppein/*`) when available