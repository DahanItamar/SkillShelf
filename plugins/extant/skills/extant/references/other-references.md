# Flags, config keys, environment variables and API symbols

Evidence for these comes from the tool's own help, the project's own files and the installed sources. Where a page states how a tool behaves, it is quoted as the page read on 2026-12-05. A rule without a quote is a procedure of this skill, not a claim about a tool.

## CLI subcommands and flags

Procedure. A subcommand or flag is verified only by help output or documentation that was already in the repository at the base: a recorded copy of the tool's help, a man page or a README kept in the repo, or a script in `scripts` for `npm test`, `npm start` and `npm run <name>`. Without that it is unverified-local, and the finding prints the check for the user, run from a folder outside the repository:

- For a subcommand with no evidence at the base, print the top-level `<tool> --help`. Never print `<tool> <subcommand> --help` for it: a tool can treat an unknown name as a program or script to run (see "Never run an unknown name" below).
- For a flag of a built-in subcommand that is verified at the base, print `<tool> <that subcommand> --help`.
- For an unverified `npm run <name>`, print nothing: the check is the `scripts` entry at the base.

A recording counts only if it was in the repository before the change.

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

## Safe form of a printed command

The skill runs none of these. The user runs them, and the safe form is part of what is printed.

Never through a package runner. A runner fetches a package and runs it, which is the thing this skill guards against:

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
  Quote: "Tools are installed into temporary, isolated environments when using uvx."
- `pipx run`.
  Source: https://pipx.pypa.io/stable/
  Quote: "Run the latest version of any app in a temporary environment with pipx run, without installing it first."
- `go run`, in every form.
  Source: https://pkg.go.dev/cmd/go
  Quote: "Run compiles and runs the named main Go package."
  Quote: "If the package argument has a version suffix (like @latest or @v1.0.0)"

Only built-in subcommands. In pnpm a name that is not a command runs a script from the repository, so print the full built-in subcommand and never a bare name.

- https://pnpm.io/cli/run
  Quote: "pnpm watch is a shorthand for pnpm run watch."

Never run an unknown name. Cargo and Yarn turn a name they do not know into a program to run, so a help command for an unverified subcommand can execute something:

- https://doc.rust-lang.org/book/ch14-05-extending-cargo.html
  Quote: "If a binary in your $PATH is named cargo-something, you can run it as if it were a Cargo subcommand by running cargo something."
- https://yarnpkg.com/cli/run
  Quote: "if one of the local workspace's dependencies exposes a binary with a matching name, this binary will get executed"

From a folder outside the repository. Several tools read configuration from the current folder before they do anything:

- Python puts the current folder first on the module search path when it runs with `-m`, so `python -m pip` can load a file from the repository. Print `pip`, and not `python -m pip`.
  Source: https://docs.python.org/3/library/sys_path_init.html
  Quote: "Otherwise, the first entry is the current directory, which is the case when executing the interactive shell, a -c command, or -m module."
- Maven reads JVM options from the project.
  Source: https://maven.apache.org/configure.html
  Quote: "Starting with Maven 3.3.1+ you can define JVM configuration via .mvn/jvm.config file which means you can define the options for your build on a per project base."
- Go can download a toolchain that a `go.mod` asks for. Print `GOTOOLCHAIN=local` before `go`, which means the toolchain that shipped with the command.
  Source: https://go.dev/doc/toolchain
  Quote: "It first looks in the PATH for a program named go1.21.9 and otherwise downloads and caches a copy of the Go 1.21.9 toolchain."
  Quote: "local indicates the bundled Go toolchain (the one that shipped with the go command being run)"

## Reading the diff

Procedure. Every git command is run as `git --no-pager ...`, and every `git diff` with `--no-ext-diff` and `--no-textconv`, so that no pager, external diff driver or text conversion filter from the configuration is run.

- https://git-scm.com/docs/git-diff
  Quote: "--no-ext-diff Disallow external diff drivers."
  Quote: "--textconv --no-textconv Allow (or disallow) external text conversion filters to be run when comparing binary files."
- https://git-scm.com/docs/git
  Quote: "-P --no-pager Do not pipe Git output into a pager."

## Config keys

Procedure. Look for the key in, in this order, as the files were at the base: a schema or type definition for the file, the code that reads the key, an existing config file or a documented example in the repository. A key found only in the lines the diff adds, or in a schema, document or code that the diff adds, is not evidence. A key that is a near miss of an existing one (`maxConnections` and `maxConnection`) is reported with the existing key named.

Classification. A key with no evidence at the base is unverified-local. When the schema at the base sets `additionalProperties` to false, the finding says the schema rejects the key and cites the schema line. When the schema allows extra keys, or there is no schema, the finding says what is missing and that nothing at the base reads the key.

- A JSON schema can reject keys it does not list, or allow them. Read the schema's `additionalProperties` before deciding that an unlisted key is an error.
  Source: https://json-schema.org/understanding-json-schema/reference/object
  Quote: "The additionalProperties keyword is used to control the handling of extra stuff, that is, properties whose names are not listed in the properties keyword"
  Quote: "By default any additional properties are allowed."

## Environment variables

Procedure. Look for the name in `.env.example`, the project's documentation, the Dockerfile, the compose and CI files, and the code that reads it. Never open a `.env` file or any file that holds real values. A variable the diff reads and nothing sets or documents is unverified-local, with the sentence "read but never set". A variable that belongs to a tool is checked against that tool's documentation kept in the repository at the base; otherwise it is unverified-local with the check printed for the user.

- A Dockerfile sets a variable with `ENV`.
  Source: https://docs.docker.com/reference/dockerfile/
  Quote: "The ENV instruction sets the environment variable <key> to the value <value>."

## API symbols

Procedure. Find the definition: in the installed sources of a dependency that the manifest or lockfile at the base lists, in its type definitions or stubs, or in the repository for the project's own code. Check the name, the number and names of the arguments, and where the symbol lives (a method of another class with a similar name is a miss). If the dependency's sources are not installed, the symbol goes under "Not checked" and is not a finding: name the dependency and the version the project pins, and ask the user for its documentation. No registry command is printed for a symbol.
