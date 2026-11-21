Feature: Season 1 curriculum copy matches the reviewed cut of Lesson 02
  This feature checks the built public page and its Markdown for the Lesson 02 copy,
  and that the lesson order, offer, purchase links and release statements are preserved.

  Scenario: Lesson 02 is retitled for context management
    Given align-season-one-curriculum-copy: the public site is built from the checkout
    Then align-season-one-curriculum-copy: lesson "02" is titled "Context management for coding agents"
    And align-season-one-curriculum-copy: the built page "index.html" does not contain "From a feature base to a working paywall"
    And align-season-one-curriculum-copy: the built page "index.md" does not contain "From a feature base to a working paywall"

  Scenario: Lesson 02 describes context management and ends before payment
    Given align-season-one-curriculum-copy: the public site is built from the checkout
    Then align-season-one-curriculum-copy: lesson "02" description mentions "context"
    And align-season-one-curriculum-copy: lesson "02" description makes no payment claim
    And align-season-one-curriculum-copy: the built page "index.md" does not contain "follow a test payment through to lesson access"

  Scenario: Lesson order and the other lessons are preserved
    Given align-season-one-curriculum-copy: the public site is built from the checkout
    Then align-season-one-curriculum-copy: the lessons are, in order:
      | number | title                                  |
      | 01     | Make your first skill reliable         |
      | 02     | Context management for coding agents   |
      | 03     | Run tests when the agent stops         |
      | 04     | Let another agent prepare a lesson draft |
      | 05     | Add a separate review pass             |
      | 06     | Shape a feature and build it with Kogen |
      | 07     | Keep one build session running         |

  Scenario: The offer and purchase links are preserved
    Given align-season-one-curriculum-copy: the public site is built from the checkout
    Then align-season-one-curriculum-copy: the built page "index.html" contains "Get Season 1 · $49" 2 times
    And align-season-one-curriculum-copy: the built page "index.html" contains "plausible-event-name=Course+access+click" 2 times
    And align-season-one-curriculum-copy: the built page "index.html" contains "The price for new buyers becomes $99 after the final lesson is released." 1 time
    And align-season-one-curriculum-copy: the built page "index.html" contains "Season one is taking shape. Videos are coming soon." 1 time
    And align-season-one-curriculum-copy: the built page "index.html" contains "Seven core lessons, with an optional eighth look behind the scenes at the course and platform." 1 time

  Scenario: Dates and release ownership statements are preserved
    Given align-season-one-curriculum-copy: the public site is built from the checkout
    Then align-season-one-curriculum-copy: README.md still states "Videos are forthcoming as of 12 November 2026"
    And align-season-one-curriculum-copy: README.md still states "A push to `main` publishes production."
    And align-season-one-curriculum-copy: README.md still states "The site is unversioned: no package version, Git tags or GitHub releases."
