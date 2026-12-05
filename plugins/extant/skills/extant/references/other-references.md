# Flags, config keys, environment variables and API symbols

Evidence for these comes from the tool's own help, the project's own files and the installed sources. Where a page states how a tool behaves, it is quoted as the page read on 2026-12-05. A rule without a quote is a procedure of this skill, not a claim about a tool.

## CLI commands and flags

Procedure. Take the flag to the tool's own help: `<tool> --help` or `<tool> <subcommand> --help`, for a tool already installed on this machine and found on the path. Never run a script inside the repository to read its help, never run the tool with any other argument, and never go through a package runner (below). A recording of the help output counts only if it was in the repository before the change. A flag the help does not list is unverified-local. If the tool is not installed, or is a different version from the one the project pins, say so under "Not checked".

Package runners are never used to read help, because they fetch a package and run it:

- `npx` and `npm exec`.
  Source: https://docs.npmjs.com/cli/v11/commands/npm-exec
  Quote: "When standard input is not a TTY or a CI environment is detected, --yes is assumed."
- `pnpm dlx`.
  Source: https://pnpm.io/cli/dlx
  Quote: "Fetches a package from the registry without installing it as a dependency, hotloads it, and runs whatever default command binary it exposes."
- `yarn dlx`.
  Source: https://yarnpkg.com/cli/dlx
  Quote: "This command will install a package within a temporary environment, and run its binary script if it contains any."
- `bunx`.
  Source: https://bun.sh/docs/pm/bunx
  Quote: "Use bunx to auto-install and run packages from npm."
- `uvx`.
  Source: https://docs.astral.sh/uv/guides/tools/
  Quote: "The uvx command invokes a tool without installing it."
- `pipx run`.
  Source: https://pipx.pypa.io/stable/
  Quote: "Run the latest version of any app in a temporary environment with pipx run, without installing it first."
- `go run` with a version suffix.
  Source: https://pkg.go.dev/cmd/go
  Quote: "If the package argument has a version suffix (like @latest or @v1.0.0)"
  Quote: "This is useful for running programs without affecting the dependencies of the main module."

Flags move between tools that look alike. A flag taken from one package manager and used on another is the commonest case.

- `--frozen-lockfile` is a Yarn flag.
  Source: https://classic.yarnpkg.com/lang/en/docs/cli/install/
  Quote: "yarn install --frozen-lockfile Don't generate a yarn.lock lockfile and fail if an update is needed."
- npm's own command for the same job is `npm ci`.
  Source: https://docs.npmjs.com/cli/v11/commands/npm-ci
  Quote: "If dependencies in the package lock do not match those in package.json, npm ci will exit with an error, instead of updating the package lock."
- A flag that npm does not define is not rejected. It becomes a configuration parameter, so "the command ran" is not evidence that the flag exists.
  Source: https://docs.npmjs.com/cli/v11/using-npm/config
  Quote: "Putting --foo bar on the command line sets the foo configuration parameter to "bar"."

## Reading the diff

Procedure. Every `git diff` is run with `--no-ext-diff`, so that no external diff driver from the configuration is run.

- https://git-scm.com/docs/git-diff
  Quote: "--no-ext-diff Disallow external diff drivers."

## Config keys

Procedure. Look for the key in, in this order: a schema or type definition for the file, the code that reads the key, an existing config file or a documented example in the repository. A key found only in the lines the diff adds is the reference, not evidence. A key that is a near miss of an existing one (`maxConnections` and `maxConnection`) is reported with the existing key named. A key found only in a schema, document or code that the diff adds is not evidence.

- A JSON schema can reject keys it does not list, or allow them. Read the schema's `additionalProperties` before deciding that an unlisted key is an error.
  Source: https://json-schema.org/understanding-json-schema/reference/object
  Quote: "The additionalProperties keyword is used to control the handling of extra stuff, that is, properties whose names are not listed in the properties keyword"
  Quote: "By default any additional properties are allowed."

## Environment variables

Procedure. Look for the name in `.env.example`, the project's documentation, the Dockerfile, the compose and CI files, and the code that reads it. Never open a `.env` file or any file that holds real values. A variable the diff reads and nothing sets or documents is unverified-local, with the sentence "read but never set". A variable that belongs to a tool is checked against that tool's help or documentation.

- A Dockerfile sets a variable with `ENV`.
  Source: https://docs.docker.com/reference/dockerfile/
  Quote: "The ENV instruction sets the environment variable <key> to the value <value>."

## API symbols

Procedure. Find the definition: in the installed sources of the dependency, in its type definitions or stubs, or in the repository for the project's own code. Check the name, the number and names of the arguments, and where the symbol lives (a method of another class with a similar name is a miss). If the dependency is not installed, the symbol is unverified-local; name the dependency and the version the project pins, and ask the user for the documentation page or for permission to run a registry command from `ecosystems.md`.
