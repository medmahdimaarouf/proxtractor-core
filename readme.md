<p align="center">
    <a href="http://proxtractor.com/" target="blank"><img src="https://res.cloudinary.com/medmahdimaarouf/image/upload/v1725070453/Proxtractor/prx-logo-light.png" width="120" alt="Proxtractor Logo" /></a>
</p>

  # Proxtractor Core

A TypeScript core library for the Proxtractor Node.js robotic process automation framework.

Proxtractor is designed to build, configure, and execute web service automation tasks using decorators, metadata, dependency injection, XML task templates, pipes, actions, and an execution engine.

**Repository:** https://github.com/proxtractor/proxtractor-core  
**Package:** `@proxtractor/core`  
**Website:** https://proxtractor.com  
**License:** MIT

## Overview

`@proxtractor/core` is the main framework module used to define and run Proxtractor applications. It provides the runtime components, decorators, task builder, dependency injection container, routing system, execution engine, metadata inspectors, adapters, services, and utility classes.

The package is intended to work as part of the complete Proxtractor framework, alongside CLI and shared packages such as `@proxtractor/common`.

## Features

- Decorator-based application configuration
- Modular application architecture
- Dependency injection container
- Module, action, pipe, task, and service metadata
- XML task template parsing and building
- Task playbook management
- Action execution engine
- Data accumulation through pipes
- Task and action lifecycle support
- File and data source adapters
- Routing and HTTP server support
- Metadata scanners and dependency scanners
- Configurable application logging
- RxJS-based action observables
- XML, JSON, and object serialization utilities
- TypeScript declarations for the public package API
- Common framework services and utilities

## Architecture

Proxtractor Core follows a modular, metadata-driven architecture.

```text
Application Module
       |
       v
Application Factory
       |
       v
Dependencies Scanner
       |
       v
Dependency Injection Container
       |
       +--> Modules
       +--> Providers
       +--> Actions
       +--> Pipes
       +--> Tasks
       |
       v
Task Builder
       |
       v
XML Task Template Parser
       |
       v
Playbook and Data Pipes
       |
       v
Execution Engine
       |
       v
Routes, Services, and Adapters
```

### Core Components

- **Application Factory**: Initializes modules and creates the application container.
- **Container**: Registers and creates framework instances.
- **Dependencies Scanner**: Discovers framework dependencies and module relationships.
- **Metadata Scanner**: Reads decorator metadata from application classes.
- **Modules**: Organize providers and framework components.
- **Actions**: Perform automation operations.
- **Pipes**: Collect, transform, and expose action data.
- **Tasks**: Coordinate actions and pipes from XML templates.
- **Builder**: Parses task definitions and constructs playbooks.
- **Engine**: Executes tasks and manages action flow.
- **Router**: Resolves application routes.
- **Services**: Provides shared framework functionality.
- **Adapters**: Supports file stores and external data sources.
- **Injector**: Resolves and manages dependencies.

## Package Information

- Package name: `@proxtractor/core`
- Package version: `1.0.0`
- CommonJS output
- ECMAScript target: ES2015
- TypeScript declarations enabled
- Source maps enabled
- Experimental decorators enabled
- Main entry: `dist/index.js`
- Type declarations: `dist/index.d.ts`

## Installation

```bash
npm install @proxtractor/core
```

For local framework development, install or link the required shared package:

```bash
npm install
npm run link:deps
```

## Dependencies

The package uses:

- `@proxtractor/common`
- `class-transformer`
- `class-validator`
- `moment`
- `reflect-metadata`
- `RxJS`
- `uid`
- `xmldom`

Development dependencies include TypeScript, Jest, ts-jest, ts-node, ESLint, Prettier, Supertest, and type definitions.

## Quick Start

Import the package entry point:

```typescript
import "reflect-metadata";
import {
  PrxApplication,
  PrxApplicationFactory
} from "@proxtractor/core";
```

Decorators and lifecycle interfaces are intended to be used when defining application modules, actions, pipes, and tasks.

## Modules

Modules group framework components and providers.

```typescript
import { PrxModule } from "@proxtractor/core";

@PrxModule({
  providers: []
})
export class AppModule {}
```

The module definition supports:

- Provider registration
- Module imports
- Exported components
- Declarations

## Pipes

Pipes collect data produced by actions.

```typescript
import {
  PrxPipe,
  BaseDataPipe,
  Accumulator
} from "@proxtractor/core";

@PrxPipe({
  selector: "my-pipe"
})
export class MyPipe extends BaseDataPipe {
  @Accumulator({
    name: "email",
    required: true
  })
  accumulateEmail(value: unknown): void {
    // Accumulate and store the produced value.
  }
}
```

## Actions

Actions perform automation operations and return an observable action context.

```typescript
import {
  PrxAction,
  Option,
  ActionContext,
  ActionObservable
} from "@proxtractor/core";

@PrxAction({
  selector: "my-action"
})
export class MyAction {
  @Option({
    name: "url",
    required: true
  })
  url: string;

  start(context: ActionContext): ActionObservable<ActionContext> {
    return new ActionObservable(async subscriber => {
      // Perform an automation operation.

      await subscriber.next(context);
      subscriber.complete();
    });
  }
}
```

A pipe can be injected into an action through the dependency injection container.

## Tasks

Tasks coordinate actions and pipes according to an XML task template.

```typescript
import {
  PrxTask,
  OnInit,
  OnSuccess,
  OnError,
  OnDataReceived
} from "@proxtractor/core";

@PrxTask({
  template: "robot.xml"
})
export class MyTask
  implements OnInit, OnSuccess, OnDataReceived, OnError {
  onInit(): void {}

  onSuccess(): void {}

  onDataReceived(): void {}

  onError(): void {}
}
```

## Task XML Template

Tasks are described using an XML template.

```xml
<?xml version="1.0" encoding="UTF-8" ?>
<task>
  <metadata>
    <meta type="title">My automation task</meta>
    <meta type="description">Example task description</meta>
    <meta type="version">1.0</meta>
  </metadata>

  <input>
    <schema>
    </schema>
  </input>

  <playbook>
    <pipe-selector>
      <action-selector
        pipe-option-key="value"
        for="parent-pipe-accumulator">
      </action-selector>

      <action-selector>
      </action-selector>
    </pipe-selector>
  </playbook>
</task>
```

The engine connects action results with pipe accumulators. When an accumulator key is not found, the framework may use an argumented or default pipe accumulator according to the task configuration.

## Lifecycle Events

The framework provides lifecycle interfaces for tasks and actions.

Common task lifecycle events include:

- `OnInit`
- `OnSuccess`
- `OnDataReceived`
- `OnError`

Lifecycle handlers allow applications to initialize resources, process collected data, report completion, and handle failures.

## Configuration

Application configuration can be injected using framework configuration decorators.

```typescript
import {
  PrxInjectable,
  Config
} from "@proxtractor/core";

@PrxInjectable()
export class ChromiumAgent {
  @Config({
    name: "CHROMIUM_EXECUTABLE",
    required: true
  })
  executablePath: string;
}
```

Configuration values can also be supplied through the application logger and application options.

## Application Initialization

The application factory is responsible for initializing modules and framework components.

Initialization includes:

1. Scanning application dependencies
2. Creating module and provider instances
3. Initializing modules
4. Building task templates
5. Resolving application routes
6. Returning a dependency injection container
7. Creating the application runtime

The application engine can be obtained from a `PrxApplication` instance:

```typescript
const application = PrxApplication.createInstance(container);
const engine = application.engine;
```

## Development

Clone the repository:

```bash
git clone https://github.com/proxtractor/proxtractor-core.git
cd proxtractor-core
npm install
```

Compile the package:

```bash
npm run build
```

Compile TypeScript directly:

```bash
npm run tsc
```

Compile in watch mode:

```bash
npm run build:watch
```

Run tests:

```bash
npm test
```

Run the compiled test application:

```bash
npm run nodemon:test
``>

## Generated Project Structure

A typical Proxtractor application may use this structure:

```text
src/
├── pipes/
│   └── main.pipe.ts
├── tasks/
│   ├── main.task.ts
│   └── main.task.xml
├── modules/
│   └── app.module.ts
└── main.ts
.env
package.json
tsconfig.json
README.md
```

## Public Exports

The main entry point exports:

- Adapters
- Builder
- Engine
- Injector
- Inspector
- Interfaces
- Router
- Application classes and factory
- Static application helpers
- Framework services
- Utilities

## Project Status

This package contains an active TypeScript implementation of the Proxtractor Core framework. Some features, APIs, documentation, and CLI integrations may continue to evolve.

Known areas for future work include:

- Project creation CLI commands
- Build and run CLI commands
- Component generators
- Dependency installation commands
- More complete testing documentation
- Additional data source adapters
- Improved validation and error messages
- Expanded action and task lifecycle documentation
- Stronger TypeScript strictness and API stability

## Contributing

Contributions are welcome.

1. Fork the repository.
2. Create a feature branch.
3. Implement and test your changes.
4. Submit a pull request.

Use TypeScript for framework source code and maintain compatibility with the existing decorator and metadata architecture.
