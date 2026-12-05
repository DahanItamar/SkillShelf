# Patterns

Ten shapes of a test that cannot fail, or fails for the wrong reason. Use the `kind` name in the finding heading. How each shape is spelled in a language is in `languages.md`.

Every pattern below carries its sources: the page, and a short exact quote from it, as the page read on 2026-12-05. The "Shape" and "Minimal assertion" lines are this skill's own wording; the quotes are what supports the pattern. Where a source gives an exception, it is repeated under "Not a finding when".

Default severity is in brackets. A test that cannot fail for a behaviour with money, auth or data-loss consequences is always required.

## 1. assertion-free [required]

**Shape.** The test calls the code and asserts nothing, so it passes unless the code throws.

**Not a finding when.** The test calls a custom assertion helper: read the helper first.

**Minimal assertion.** Assert the return value or the changed state the test name promises.

Sources (fetched 2026-12-05):
- https://raw.githubusercontent.com/SonarSource/sonar-java/master/sonar-java-plugin/src/main/resources/org/sonar/l10n/java/rules/java/S2699.html
  Quote: "A test case without assertions ensures only that no exceptions are thrown. Beyond basic runnability, it ensures nothing about the behavior of the code under test."
- https://raw.githubusercontent.com/SonarSource/sonar-dotnet/master/analyzers/rspec/cs/S2699.html
  Quote: "Test methods that include a call to a custom assertion method will not raise any issues."
- https://raw.githubusercontent.com/jest-community/eslint-plugin-jest/main/docs/rules/expect-expect.md
  Quote: "This rule triggers when there is no call made to expect in a test, to prevent users from forgetting to add assertions."
- https://arxiv.org/abs/2602.07900
  Quote: "When tests are written, their files contain substantially more statements that print runtime values than assertions that check conditions."

## 2. tautology [required]

**Shape.** An assertion that holds whatever the code does: a value compared with itself, a literal asserted to be true, a result that is constant.

**Not a finding when.** The test is about equality or hashing and compares an object with itself on purpose.

**Minimal assertion.** Replace one side with a literal written from the specification.

Sources (fetched 2026-12-05):
- https://raw.githubusercontent.com/SonarSource/sonar-java/master/sonar-java-plugin/src/main/resources/org/sonar/l10n/java/rules/java/S5863.html
  Quote: "Assertions comparing an object to itself are more likely to be bugs due to developer's carelessness."
  Quote: "In a unit test validating the equals(...) and hashCode() methods, it's legitimate to compare an object to itself."
- https://raw.githubusercontent.com/SonarSource/sonar-python/master/python-checks/src/main/resources/org/sonar/l10n/py/rules/python/S5914.html
  Quote: "An assertion which fails or succeeds all the time does not achieve this."

## 3. mocked-subject [required]

**Shape.** The unit under test is replaced by a mock or stub and the assertion checks what the mock was told to return. The real code is never run.

**Not a finding when.** A collaborator is mocked, the real unit runs and its own result is asserted.

**Minimal assertion.** Call the real function and assert its result; fake only the boundary the code talks to.

Sources (fetched 2026-12-05):
- https://testing.googleblog.com/2013/05/testing-on-toilet-dont-overuse-mocks.html
  Quote: "When you tell a mock how to behave, the only assurance you get with your tests is that your code will work if your mocks behave exactly like your real implementations."

## 4. snapshot-only [recommended]

**Shape.** A snapshot comparison is the only assertion on a value computed by logic (a price, a permission, a sort order), or the snapshot was regenerated in the same change as the code.

**Not a finding when.** The exact output is the specification (rendered markup, a serialization format) and the snapshot was reviewed.

**Minimal assertion.** Assert the fields that carry the logic against literals and keep the snapshot for the rest.

Sources (fetched 2026-12-05):
- https://jestjs.io/docs/snapshot-testing
  Quote: "A typical snapshot test case renders a UI component, takes a snapshot, then compares it to a reference snapshot file stored alongside the test."
  Quote: "Commit snapshots and review them as part of your regular code review process."

## 5. never-runs [required]

**Shape.** An assertion exists but execution does not reach it, or the test ends before it runs: an assertion inside a loop, callback or `if` that runs zero times when the code is wrong; a promise that is neither awaited nor returned; an assertion in a thread other than the one running the test.

**Not a finding when.** The loop runs over a fixed non-empty literal, or the number of assertions is also checked.

**Minimal assertion.** Assert the length or contents first, then loop; await or return every promise; count the assertions (`expect.assertions(n)` in Jest).

Sources (fetched 2026-12-05):
- https://jestjs.io/docs/expect
  Quote: "expect.assertions(number) verifies that a certain number of assertions are called during a test. This is often useful when testing asynchronous code, in order to make sure that assertions in a callback actually got called."
- https://jestjs.io/docs/asynchronous
  Quote: "Be sure to return (or await) the promise - if you omit the return/await statement, your test will complete before the promise returned from fetchData resolves or rejects."
- https://raw.githubusercontent.com/jest-community/eslint-plugin-jest/main/docs/rules/valid-expect.md
  Quote: "or when an async assertion was not awaited or returned"
- https://pkg.go.dev/testing
  Quote: "FailNow must be called from the goroutine running the test or benchmark function, not from other goroutines created during the test."

## 6. swallowed-failure [required]

**Shape.** The assertion sits in a `catch`, `rescue` or `except`, or the failing outcome is caught, so a wrong result and an expected exception both end green.

**Not a finding when.** The catch asserts the error type and message and the no-throw path fails the test explicitly.

**Minimal assertion.** Use the framework's own check for an expected error (`assert.throws`, `pytest.raises`, `assertThrows`, `rejects`) and pin the message.

Sources (fetched 2026-12-05):
- https://raw.githubusercontent.com/jest-community/eslint-plugin-jest/main/docs/rules/no-conditional-expect.md
  Quote: "Jest only considers a test to have failed if it throws an error, meaning if calls to assertion functions like expect occur in conditional code such as a catch statement, tests can end up passing but not actually test anything."
- https://docs.pytest.org/en/stable/how-to/assert.html
  Quote: "In order to write assertions about raised exceptions, you can use pytest.raises() as a context manager like this"
- https://docs.junit.org/current/api/org.junit.jupiter.api/org/junit/jupiter/api/Assertions.html
  Quote: "Assert that execution of the supplied executable throws an exception of the expectedType and return the exception."
- https://nodejs.org/api/assert.html
  Quote: "assert.throws(fn[, error][, message])"
- https://arxiv.org/abs/2607.18057
  Quote: "Across both languages, error-handling constructs (e.g., try and catch blocks) are the most consistently under-tested, with miss rates reaching 86.0% in Java and 81.0% in Python."

## 7. skipped [required]

**Shape.** The test is marked skipped, ignored, disabled or pending, or a focus marker (`only`, `fit`) makes the other tests in the run not execute.

**Not a finding when.** The skip is conditional on the environment (a platform, a service that cannot exist here) and another test pins the behaviour. A skip with a written reason and a tracking reference lowers the finding to recommended.

**Minimal assertion.** Unskip it, or delete it and record the behaviour as unpinned. Remove every committed focus marker.

Sources (fetched 2026-12-05):
- https://raw.githubusercontent.com/jest-community/eslint-plugin-jest/main/docs/rules/no-disabled-tests.md
  Quote: "Jest has a feature that allows you to temporarily mark tests as disabled. This feature is often helpful while debugging or to create placeholders for future tests."
- https://raw.githubusercontent.com/jest-community/eslint-plugin-jest/main/docs/rules/no-focused-tests.md
  Quote: "After you have fixed your test and before committing the changes you have to remove .only to ensure all tests are executed on your build system."
- https://nodejs.org/api/test.html
  Quote: "Individual tests can be skipped by passing the skip option to the test"
- https://xunit.net/xunit.analyzers/rules/xUnit1004
  Quote: "Skipping tests should be considered a temporary mechanism, and as such, tests which are skipped are highlighted so they're easier to see and to allow the developer to fix the issue."
  Quote: "For v3 test projects, using SkipWhen or SkipUnless suppresses this analyzer, since that's used to conditionally skip tests based on the testing environment."
- https://raw.githubusercontent.com/SonarSource/sonar-java/master/sonar-java-plugin/src/main/resources/org/sonar/l10n/java/rules/java/S1607.html
  Quote: "But without some kind of notation about why the test is being ignored, it may never be reactivated."

## 8. call-only [recommended]

**Shape.** The assertion checks that a collaborator was called, or how often, and nothing about the result or the arguments.

**Not a finding when.** The call is the behaviour (an email sent, an event published) and the arguments that matter are also asserted.

**Minimal assertion.** Assert the outcome, or assert the call with its exact arguments.

Sources (fetched 2026-12-05):
- https://raw.githubusercontent.com/jest-community/eslint-plugin-jest/main/docs/rules/prefer-called-with.md
  Quote: "The assertion is stronger when arguments are also validated using the toHaveBeenCalledWith() matcher."
- https://docs.python.org/3/library/unittest.mock.html
  Quote: "Assert that the mock was called at least once."
  Quote: "Assert that the mock was called exactly once and that call was with the specified arguments."
- https://testing.googleblog.com/2013/05/testing-on-toilet-dont-overuse-mocks.html
  Quote: "Tests should typically know little about the code's implementation, and should focus on testing the code's public interface."

## 9. broad-matcher [required for core logic, else recommended]

**Shape.** The assertion accepts a wide set of values: truthy, defined, any error, any instance of a type, a panic with any message.

**Not a finding when.** Presence is the specified behaviour (a token exists) and its content is covered by another assertion.

**Minimal assertion.** Assert the exact expected value or the exact fields.

Sources (fetched 2026-12-05):
- https://jestjs.io/docs/expect
  Quote: "Use .toBeTruthy when you don't care what a value is and you want to ensure a value is true in a boolean context."
  Quote: "expect.any(constructor) matches anything that was created with the given constructor or if it's a primitive that is of the passed type."
- https://nodejs.org/api/assert.html
  Quote: "Tests if value is truthy."
- https://rspec.info/features/3-13/rspec-expectations/built-in-matchers/raise-error/
  Quote: "The most basic form passes if any error is thrown:"
- https://doc.rust-lang.org/book/ch11-01-writing-tests.html
  Quote: "A should_panic test would pass even if the test panics for a different reason from the one we were expecting."

## 10. nondeterministic [recommended]

**Shape.** The result depends on something other than the code: a fixed calendar date that will pass, the clock, a random value, file I/O, the environment. The test passes today and fails later, or fails on another machine, with no change to the code.

**Not a finding when.** The clock or random source is injected or frozen in the test.

**Minimal assertion.** Inject or freeze the source, then assert a literal.

Sources (fetched 2026-12-05):
- https://arxiv.org/abs/2602.03556
  Quote: "Flaky tests yield different results when executed multiple times for the same version of the source code."
- https://arxiv.org/abs/2607.12068
  Quote: "due mostly to their reliance on file I/O and non-deterministic logic, agent-generated tests exhibited a higher risk of flakiness (Candidate Rate: 0.41 vs. 0.30)."
