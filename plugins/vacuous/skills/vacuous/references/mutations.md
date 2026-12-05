# Mutations and mutation tools

The mutations in the menu are the families that established mutation tools apply. Using their names means a survivor named here is one the tool would also try. Each entry gives the page and an exact quote as the page read on 2026-12-05.

## What a mutation is

- https://raw.githubusercontent.com/zimmski/go-mutesting/master/README.md
  Quote: "Mutation testing involves modifying a program in small ways. Each mutated version is called a mutant and tests detect and reject mutants by causing the behavior of the original version to differ from the mutant."

## Menu

Pick the family that fits the behaviour, then apply it to the code in front of you.

- Boundary: `<`, `<=`, `>`, `>=` replaced with the boundary counterpart.
  Source: https://pitest.org/quickstart/mutators/
  Quote: "The conditionals boundary mutator replaces the relational operators <, <=, >, >= with their boundary counterpart as per the table below."
- Negate a condition: `==` to `!=` and the like.
  Source: https://pitest.org/quickstart/mutators/
  Quote: "The negate conditionals mutator will mutate all conditionals found according to the replacement table below."
- Condition forced true or false: an `if (a > b)` becomes `if (false)`. This is how to skip an error branch.
  Source: https://stryker-mutator.io/docs/mutation-testing-elements/supported-mutators/
  Quote: "GreaterThanToFalse if (a > b) { } if (false) { }"
- Arithmetic operator swapped: `a - b` becomes `a + b`.
  Source: https://stryker-mutator.io/docs/mutation-testing-elements/supported-mutators/
  Quote: "SubtractionNegation a - b a + b"
  Source: https://pitest.org/quickstart/mutators/
  Quote: "The math mutator replaces binary arithmetic operations for either integer or floating-point arithmetic with another operation."
- Number returned replaced by 0.
  Source: https://pitest.org/quickstart/mutators/
  Quote: "Replaces int, short, long, char, float and double return values with 0."
- Collection returned replaced by an empty one.
  Source: https://pitest.org/quickstart/mutators/
  Quote: "Replaces return values with an 'empty' value for that type as follows"
- Call removed (drop a call to a collaborator, drop an await on it).
  Source: https://pitest.org/quickstart/mutators/
  Quote: "The void method call mutator removes method calls to void methods."
- Block emptied.
  Source: https://stryker-mutator.io/docs/mutation-testing-elements/supported-mutators/
  Quote: "This mutant operator removes the content of every block statement."
- Method of a chain removed: `filter()`, `sort()`, `reverse()`.
  Source: https://stryker-mutator.io/docs/mutation-testing-elements/supported-mutators/
  Quote: "FilterRemoval filter()"
  Quote: "SortRemoval sort()"
  Quote: "ReverseRemoval reverse()"
- String emptied.
  Source: https://stryker-mutator.io/docs/mutation-testing-elements/supported-mutators/
  Quote: "FilledStringToEmpty "foo" (filled string) "" (empty string)"

## Mutation tools

Name a command only when the project already uses the tool. Print it; do not run it and do not suggest installing a tool.

- JavaScript and TypeScript, Stryker. A project that has run its setup has a `stryker.config.mjs`.
  Source: https://stryker-mutator.io/docs/stryker-js/getting-started/
  Quote: "Run Stryker to mutation test your project npx stryker run"
  Quote: "inspect the stryker.config.mjs file"
- Python, mutmut.
  Source: https://raw.githubusercontent.com/boxed/mutmut/main/README.rst
  Quote: "pip install mutmut mutmut run"
- Java and Kotlin, PIT. Maven and Gradle commands.
  Source: https://pitest.org/quickstart/maven/
  Quote: "mvn test-compile org.pitest:pitest-maven:mutationCoverage"
  Source: https://raw.githubusercontent.com/szpak/gradle-pitest-plugin/master/README.md
  Quote: "Call Gradle with pitest task: gradle pitest"
- Rust, cargo-mutants.
  Source: https://github.com/sourcefrog/cargo-mutants
  Quote: "From within a Rust source directory, just run cargo mutants"
- Go, gremlins and go-mutesting.
  Source: https://raw.githubusercontent.com/go-gremlins/gremlins/main/README.md
  Quote: "gremlins unleash"
  Source: https://raw.githubusercontent.com/zimmski/go-mutesting/master/README.md
  Quote: "Every target can be either a Go source file, a directory or a package. Directories and packages can also include the ... wildcard pattern which will search recursively for Go source files."
- C#, Stryker.NET. Its optional config file is `stryker-config.json`.
  Source: https://stryker-mutator.io/docs/stryker-net/getting-started/
  Quote: "Simply run stryker and it will find your source project to mutate. dotnet stryker"
  Quote: "adding a stryker-config.json file to your run location"
- Ruby, mutant.
  Source: https://raw.githubusercontent.com/mbj/mutant/main/README.md
  Quote: "mutant run --use rspec --usage opensource --require ./lib/person 'Person#adult?'"
