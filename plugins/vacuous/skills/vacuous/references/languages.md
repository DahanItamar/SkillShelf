# Per-language shapes

Pattern names refer to `patterns.md`. Each entry says how the pattern is spelled in that language, then gives the page and an exact quote as the page read on 2026-12-05. Only what a page states is listed; a language section is short on purpose. Read the one language in front of you.

## JavaScript and TypeScript (Jest, node:test)

- assertion-free: a test body with no `expect` call.
  Source: https://raw.githubusercontent.com/jest-community/eslint-plugin-jest/main/docs/rules/expect-expect.md
  Quote: "Ensure that there is at least one expect call made in a test."
- never-runs: an async assertion that is not awaited or returned, for example `expect(Promise.resolve('Hi!')).resolves.toBe('Hi!');`.
  Source: https://raw.githubusercontent.com/jest-community/eslint-plugin-jest/main/docs/rules/valid-expect.md
  Quote: "expect(Promise.resolve('Hi!')).resolves.toBe('Hi!');"
- never-runs: an assertion that is never called. Fix: count assertions with `expect.assertions(number)` or `expect.hasAssertions()`.
  Source: https://jestjs.io/docs/expect
  Quote: "expect.hasAssertions() verifies that at least one assertion is called during a test."
- swallowed-failure: `expect` inside an `if` or a `catch`.
  Source: https://raw.githubusercontent.com/jest-community/eslint-plugin-jest/main/docs/rules/no-conditional-expect.md
  Quote: "This rule prevents the use of expect in conditional blocks, such as ifs & catchs."
- skipped: the ways Jest disables a test.
  Source: https://raw.githubusercontent.com/jest-community/eslint-plugin-jest/main/docs/rules/no-disabled-tests.md
  Quote: "by appending .skip to the test-suite or test-case"
  Quote: "by prepending the test function name with x"
  Quote: "by declaring a test with a name but no function body"
- skipped (focus): the ways Jest focuses a test.
  Source: https://raw.githubusercontent.com/jest-community/eslint-plugin-jest/main/docs/rules/no-focused-tests.md
  Quote: "This rule looks for every describe.only, it.only, test.only, fdescribe, and fit occurrences within the source code."
- call-only: `toHaveBeenCalled()` alone. Fix: `toHaveBeenCalledWith(...)`.
  Source: https://jestjs.io/docs/expect
  Quote: "Use .toHaveBeenCalledWith to ensure that a mock function was called with specific arguments."
- broad-matcher: `toBeTruthy`, `expect.any(Type)`.
  Source: https://jestjs.io/docs/expect
  Quote: "Use .toBeTruthy when you don't care what a value is and you want to ensure a value is true in a boolean context."
- skipped (node:test): `test.skip()`, the `skip` option or the `skip()` method.
  Source: https://nodejs.org/api/test.html
  Quote: "Shorthand for skipping a test, same as test([name], { skip: true }[, fn])."
  Quote: "Individual tests can be skipped by passing the skip option to the test, or by calling the test context's skip() method as shown in the following example."
- node:assert: `assert.ok(value)` accepts any truthy value; `assert.rejects(asyncFn[, error][, message])` and `assert.throws(fn[, error][, message])` check an expected failure.
  Source: https://nodejs.org/api/assert.html
  Quote: "Tests if value is truthy."
  Quote: "assert.rejects(asyncFn[, error][, message])"

## Python (pytest, unittest)

- tautology: an `assert` or `assertTrue` on a value that is always true or always false.
  Source: https://raw.githubusercontent.com/SonarSource/sonar-python/master/python-checks/src/main/resources/org/sonar/l10n/py/rules/python/S5914.html
  Quote: "an assert statement or a unittest's assertTrue or assertFalse method is called with a value which will be always True or always False."
- swallowed-failure: catching the exception by hand. Fix: `pytest.raises`.
  Source: https://docs.pytest.org/en/stable/how-to/assert.html
  Quote: "Note that pytest.raises will match the exception type or any subclasses (like the standard except statement)."
- skipped: `xfail` without `strict=True` does not fail the run when the test passes unexpectedly.
  Source: https://docs.pytest.org/en/stable/how-to/skipping.html
  Quote: "Both XFAIL and XPASS don't fail the test suite by default."
  Quote: "This will make XPASS ("unexpectedly passing") results from this test to fail the test suite."
- call-only: `assert_called()` or `assert_called_once()`. Fix: `assert_called_once_with(...)`.
  Source: https://docs.python.org/3/library/unittest.mock.html
  Quote: "Assert that the mock was called at least once."
  Quote: "Assert that the mock was called exactly once and that call was with the specified arguments."

## Go (testing, testify)

- never-runs: a failure raised from a goroutine other than the one running the test.
  Source: https://pkg.go.dev/testing
  Quote: "FailNow must be called from the goroutine running the test or benchmark function, not from other goroutines created during the test."
- skipped: `t.Skip`.
  Source: https://pkg.go.dev/testing
  Quote: "Skip is equivalent to Log followed by SkipNow."
  Quote: "SkipNow marks the test as having been skipped and stops its execution by calling runtime.Goexit."
- Not a swallowed-failure: a failed testify `assert` call still marks the test as failed and lets it continue; `require` stops it. A test that carries on after a failed `assert` is not a finding by itself.
  Source: https://pkg.go.dev/github.com/stretchr/testify/assert
  Quote: "All functions in this package return a bool value indicating whether the assertion has passed."
  Source: https://github.com/stretchr/testify
  Quote: "Every assert func takes the testing.T object as the first argument. This is how it writes the errors out through the normal go test capabilities."
  Source: https://pkg.go.dev/testing
  Quote: "Fail marks the function as having failed but continues execution."
  Source: https://pkg.go.dev/github.com/stretchr/testify/require
  Quote: "Package require implements the same assertions as the assert package but stops test execution when a test fails."

## Java and Kotlin (JUnit)

- assertion-free: a test method with no assertion.
  Source: https://raw.githubusercontent.com/SonarSource/sonar-java/master/sonar-java-plugin/src/main/resources/org/sonar/l10n/java/rules/java/S2699.html
  Quote: "A test case without assertions ensures only that no exceptions are thrown."
- tautology: an object compared with itself, and an assertion on a literal such as `assertTrue(true)`.
  Source: https://raw.githubusercontent.com/SonarSource/sonar-java/master/sonar-java-plugin/src/main/resources/org/sonar/l10n/java/rules/java/S5863.html
  Quote: "This rule raises an issue when the actual expression matches the expected expression."
  Source: https://raw.githubusercontent.com/SonarSource/sonar-java/master/sonar-java-plugin/src/main/resources/org/sonar/l10n/java/rules/java/S2701.html
  Quote: "Assert.assertTrue(true); // Noncompliant"
- Not a tautology: `assertEquals(true, something())` is a style issue, because the value under test is still asserted. Fix: `assertTrue(something())`.
  Source: https://raw.githubusercontent.com/SonarSource/sonar-java/master/sonar-java-plugin/src/main/resources/org/sonar/l10n/java/rules/java/S2701.html
  Quote: "assertEquals(true, something()); // Noncompliant"
  Quote: "assertTrue(something());"
- skipped: `@Disabled` (JUnit 5) and `@Ignore` (JUnit 4).
  Source: https://docs.junit.org/current/writing-tests/disabling-tests.html
  Quote: "If a test method is disabled via @Disabled, that prevents execution of the test method"
  Source: https://raw.githubusercontent.com/SonarSource/sonar-java/master/sonar-java-plugin/src/main/resources/org/sonar/l10n/java/rules/java/S1607.html
  Quote: "For Junit5, this rule targets the @Disabled annotation."
- swallowed-failure: Fix: `assertThrows`.
  Source: https://docs.junit.org/current/api/org.junit.jupiter.api/org/junit/jupiter/api/Assertions.html
  Quote: "Assert that execution of the supplied executable throws an exception of the expectedType and return the exception."

## C# (xUnit, NUnit, MSTest)

- assertion-free: a test method with an action and no assertion.
  Source: https://raw.githubusercontent.com/SonarSource/sonar-dotnet/master/analyzers/rspec/cs/S2699.html
  Quote: "The rule targets test methods that lack an assertion and consist solely of an action and, optionally, a setup."
  Quote: "Those tests increase the coverage without enforcing anything on the covered code, resulting in a false sense of security."
- skipped: a skipped xUnit test.
  Source: https://xunit.net/xunit.analyzers/rules/xUnit1004
  Quote: "Tests should not be skipped long term."
- skipped: an ignored test with no reason.
  Source: https://raw.githubusercontent.com/SonarSource/sonar-dotnet/master/analyzers/rspec/cs/S1607.html
  Quote: "This rule raises an issue for each ignored test that does not have a WorkItem attribute nor a comment about why it is being skipped on the right side of the Ignore attribute."

## Rust (cargo test)

- skipped: `#[ignore]`.
  Source: https://doc.rust-lang.org/reference/attributes/testing.html
  Quote: "The ignore attribute can be used with the test attribute to tell the test harness to not execute that function as a test."
- broad-matcher: `#[should_panic]` without `expected`.
  Source: https://doc.rust-lang.org/book/ch11-01-writing-tests.html
  Quote: "To make should_panic tests more precise, we can add an optional expected parameter to the should_panic attribute."
  Source: https://doc.rust-lang.org/reference/attributes/testing.html
  Quote: "The should_panic attribute causes a test to pass only if the test function to which the attribute is applied panics."

## Ruby (RSpec)

- skipped: a skipped example is not executed.
  Source: https://rspec.info/features/3-13/rspec-core/pending-and-skipped-examples/
  Quote: "An example can either be marked as skipped, in which is it not executed, or pending in which it is executed but failure will not cause a failure of the entire suite."
- broad-matcher: `raise_error` with no class or message passes for any error.
  Source: https://rspec.info/features/3-13/rspec-expectations/built-in-matchers/raise-error/
  Quote: "The most basic form passes if any error is thrown:"
