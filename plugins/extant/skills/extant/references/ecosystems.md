# Ecosystems

For each ecosystem: where a dependency is declared, what local evidence can show it exists, the read-only registry command to print for the user, and the signals that make an unverified name suspicious. The registry commands use the network. Print them, run one only after the user agrees to that exact command.

Every entry gives the page and an exact quote as the page read on 2026-12-05. A rule without a quote is not in this file.

## Signals that apply everywhere

A name that is unverified locally and also shows one of these is classified suspicious.

- A name close to a popular package, or to one the project already uses.
  Source: https://www.aikido.dev/blog/slopsquatting-ai-package-hallucination-attacks
  Quote: "Typosquatting is when an attacker registers a malicious package with a name close enough to a popular package that a user will typo their way into it."
- A name an AI model would invent: plausible, descriptive, and not in any manifest or lockfile.
  Source: https://www.aikido.dev/blog/slopsquatting-ai-package-hallucination-attacks
  Quote: "Slopsquatting, also called hallucination squatting, is what happens when an attacker registers a package name that AI models tend to hallucinate, then waits for developers to install it on an AI's recommendation."
  Source: https://arxiv.org/abs/2406.10279
  Quote: "including a staggering 205,474 unique examples of hallucinated package names"
- A name an agent suggests installing at once, with no check.
  Source: https://www.trendmicro.com/vinfo/us/security/news/cybercrime-and-digital-threats/slopsquatting-when-ai-agents-hallucinate-malicious-packages
  Quote: "When agents hallucinate dependencies or install unverified packages, they create an opportunity for slopsquatting attacks, in which malicious actors pre-register those same hallucinated names on public registries."
- A lockfile edited by hand instead of by the package manager.
  Source: https://doc.rust-lang.org/cargo/guide/cargo-toml-vs-cargo-lock.html
  Quote: "Cargo.lock contains exact information about your dependencies. It is maintained by Cargo and should not be manually edited."
  Source: https://docs.gradle.org/current/userguide/dependency_locking.html
  Quote: "Manual edits can break the build and are not advised."

## npm (JavaScript, TypeScript)

- Declared in `package.json`.
  Source: https://docs.npmjs.com/cli/v11/configuring-npm/package-json
  Quote: "Dependencies are specified in a simple object that maps a package name to a version range."
- Lock evidence: `package-lock.json`. An entry records where the package came from and a checksum. An entry the same diff adds without them is not evidence.
  Source: https://docs.npmjs.com/cli/v11/configuring-npm/package-lock-json
  Quote: "resolved: The place where the package was actually resolved from."
  Quote: "integrity: A sha512 or sha1 Standard Subresource Integrity string for the artifact that was unpacked in this location."
- Signal: an install script.
  Source: https://docs.npmjs.com/cli/v11/configuring-npm/package-lock-json
  Quote: "hasInstallScript: A flag to indicate that the package has a preinstall, install, or postinstall script."
- Signal: a git source instead of a registry version.
  Source: https://docs.npmjs.com/cli/v11/configuring-npm/package-lock-json
  Quote: "In the case of git dependencies, this will be the full git url with commit sha."
- Signal: `npx <name>` fetches and runs a package.
  Source: https://docs.npmjs.com/cli/v11/commands/npm-exec
  Quote: "This command allows you to run an arbitrary command from an npm package (either one installed locally, or fetched remotely)"
- Installed sources: `node_modules` of the project.
  Source: https://docs.npmjs.com/cli/v11/configuring-npm/folders
  Quote: "Local install (default): puts stuff in ./node_modules of the current package root."
- Registry command (network, read-only): `npm view <pkg> name time repository`. Look for the first version-time pair (the publish date), a repository link that is the library's real home, and how many versions exist.
  Source: https://docs.npmjs.com/cli/v11/commands/npm-view
  Quote: "This command shows data about a package and prints it to stdout."
  Quote: "Field names can be specified after the package descriptor."
  Quote: "This will return all version-time pairs, but the context will be for that specific version."
  Quote: "npm view npm repository.url"

## Python (PyPI)

- Declared in `requirements.txt` or in `pyproject.toml`.
  Source: https://pip.pypa.io/en/stable/reference/requirements-file-format/
  Quote: "Requirements files serve as a list of items to be installed by pip, when using pip install."
  Source: https://packaging.python.org/en/latest/guides/writing-pyproject-toml/
  Quote: "If your project has dependencies, list them like this:"
- The import name is not the package name. Look the import up through the installed package before treating it as missing, and never install a package just because of an import line.
  Source: https://packaging.python.org/en/latest/discussions/distribution-package-vs-import-package/
  Quote: "PyPI and other package indices do not enforce any relationship between the name of a distribution package and the import packages it provides."
  Quote: "(A consequence of this is that you cannot blindly install the PyPI package foo if you see import foo; this may install an unintended, and potentially even malicious package.)"
- Installed sources: the installed files of a package are listed in its `RECORD` file, in the environment's `site-packages`.
  Source: https://packaging.python.org/en/latest/specifications/recording-installed-packages/
  Quote: "The RECORD file holds the list of installed files."
  Source: https://docs.python.org/3/library/site.html
  Quote: "site-packages"
- Signal: an extra package index. pip checks every location and takes the best match, so a public name can win over a private one.
  Source: https://pip.pypa.io/en/stable/cli/pip_install/
  Quote: "There is no priority in the locations that are searched. Rather they are all checked, and the "best" match for the requirements (in terms of version number - see the specification for details) is selected."
- Registry command (network, read-only): `pip index versions <pkg>`. It lists the versions the index has. It does not show dates or the repository link; for those the user can open the package's page on the index.
  Source: https://pip.pypa.io/en/stable/cli/pip_index/
  Quote: "Inspect information available from package indexes."
  Quote: "python -m pip index versions <package>"
- If the user wants the files, `pip download --no-deps --only-binary=:all: -d <empty directory> <pkg>` downloads without installing and without source packages.
  Source: https://pip.pypa.io/en/stable/cli/pip_download/
  Quote: "Download packages from: PyPI (and other indexes) using requirement specifiers."
  Quote: "Do not use source packages."
  Quote: "Don't install package dependencies."

## Go

- Declared in `go.mod`; hashes in `go.sum`; vendored copies listed in `vendor/modules.txt`.
  Source: https://go.dev/ref/mod
  Quote: "A require directive declares a minimum required version of a given module dependency."
  Quote: "Each line in go.sum has three fields separated by spaces: a module path, a version (possibly ending with /go.mod), and a hash."
- An import path belongs to the module whose path is its prefix.
  Source: https://go.dev/ref/mod
  Quote: "A module path is the canonical name for a module, declared with the module directive in the module's go.mod file."
- Registry command (network, read-only): `go list -m -versions <module>`.
  Source: https://pkg.go.dev/cmd/go
  Quote: "The -versions flag causes list to set the Module's Versions field to a list of all known versions of that module, ordered according to semantic versioning, earliest to latest."
  Quote: "The -m flag causes list to list modules instead of packages."

## Rust (Cargo)

- Declared in `Cargo.toml`. A dependency can be renamed, so the name in `use` can differ from the package.
  Source: https://doc.rust-lang.org/cargo/reference/specifying-dependencies.html
  Quote: "Your crates can depend on other libraries from crates.io or other registries, git repositories, or subdirectories on your local file system."
  Quote: "the key you write for a dependency typically matches up to the name of the crate you import from in the code."
- Lock evidence: `Cargo.lock`.
  Source: https://doc.rust-lang.org/cargo/guide/cargo-toml-vs-cargo-lock.html
  Quote: "Cargo.lock contains exact information about your dependencies."
- Registry commands (network, read-only): `cargo search <name> --limit 5`, and `cargo info <name>` where the installed Cargo has it.
  Source: https://doc.rust-lang.org/cargo/commands/cargo-search.html
  Quote: "This performs a textual search for crates on https://crates.io."
  Quote: "Limit the number of results (default: 10, max: 100)."
  Source: https://doc.rust-lang.org/cargo/commands/cargo-info.html
  Quote: "This command displays information about a package."

## Ruby (RubyGems, Bundler)

- Declared in the `Gemfile` with one `gem` line per requirement.
  Source: https://raw.githubusercontent.com/rubygems/rubygems/master/lib/bundler/man/gemfile.5.ronn
  Quote: "Specify gem requirements using the gem method, with the following arguments."
- Lock evidence: `Gemfile.lock`.
  Source: https://raw.githubusercontent.com/rubygems/rubygems/master/lib/bundler/man/bundle-install.1.ronn
  Quote: "If a Gemfile.lock does exist, and you have not updated your Gemfile(5), Bundler will fetch all remote sources, but use the dependencies specified in the Gemfile.lock instead of resolving dependencies."
- Registry command (network, read-only): `gem info -r <name>`.
  Source: https://guides.rubygems.org/command-reference/
  Quote: "gem info Show information for the given gem"
  Quote: "-r, --remote - Restrict operations to the REMOTE domain"

## Java and Kotlin (Maven, Gradle)

- Declared in the `pom.xml` dependency list, or in the Gradle build file.
  Source: https://maven.apache.org/pom.html
  Quote: "The cornerstone of the POM is its dependency list."
- Lock evidence: `gradle.lockfile`, when the project uses dependency locking.
  Source: https://docs.gradle.org/current/userguide/dependency_locking.html
  Quote: "This is a Gradle generated file for dependency locking."
- No registry command is listed here. For an unverified coordinate, name the group and artifact and ask the user to look them up on the repository the build uses.

## C# (NuGet)

- Declared as a `PackageReference` in the project file.
  Source: https://learn.microsoft.com/en-us/nuget/consume-packages/package-references-in-project-files
  Quote: "<PackageReference Include="Contoso.Utility.UsefulStuff" Version="3.6.0" />"
- Lock evidence: `packages.lock.json`, when the project uses it.
  Source: https://learn.microsoft.com/en-us/nuget/consume-packages/package-references-in-project-files
  Quote: "lists all the package dependencies"
- Registry command (network, read-only): `dotnet package search <id> --exact-match`.
  Source: https://learn.microsoft.com/en-us/dotnet/core/tools/dotnet-package-search
  Quote: "The dotnet package search command searches for a NuGet package."
  Quote: "dotnet package search <SEARCH TERM> [--configfile <FILE>] [--exact-match]"
