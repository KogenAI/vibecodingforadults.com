Feature: Build a whole app with coding agents
  This feature is for the signed-out visitor on the public Vibe Coding for Adults site.
  Verify the source SHA-256 of each revision-1 Studio original from the approved private handoff before copying it. The built output serves those exact bytes, not the mockup, full frames or preview tiles.
  Release verification after authorization covers the exact deployed commit, actual homepage and About copy, signed-out course handoff and actual public link preview; no local test is proof of deployment, private analytics receipt or checkout.

  Background:
    Given refresh-course-homepage-with-lesson-examples: the public static site is built

  Scenario: A visitor discovers what they can build and how to get the course
    Then refresh-course-homepage-with-lesson-examples: a signed-out visitor sees and uses the refreshed landing page
      """
      {
        "headline": "Build software with coding agents.",
        "supporting": "Already tried using an agent to build or change an app? Follow how I build this course platform, then use the same methods to build an app of your own.",
        "nav": [["Curriculum", "/#course"], ["Sign in", "https://course.vibecodingforadults.com/"]],
        "heroLinks": [["Get the course · $49", "https://course.vibecodingforadults.com/"], ["See what you’ll learn", "#course"], ["Almir Sarajčić", "https://almirsarajcic.com"]],
        "curriculumHeading": "What you’ll learn",
        "curriculumIntro": "Follow how I build this course platform, then use the same methods to build an app of your own. You’ll write skills and workflows you can reuse across different apps and features.",
        "rows": [
          ["01", "Make your first skill reliable", "Write a skill for a task you repeat and test it on different examples."],
          ["02", "Context management for coding agents", "Start new work with the context you know your agent will need."],
          ["03", "Run tests when the agent stops", "Have your agent run tests automatically when it finishes a change."],
          ["04", "Let another agent prepare a lesson draft", "Give another agent a tool it can use to do a specific job in your app."],
          ["05", "Add a separate review pass", "Have a second agent review the change, then fix the problems it catches."],
          ["06", "Shape a feature and build it with Kogen", "Turn a rough request into a feature brief and check that the build meets it."],
          ["07", "Keep one build session running", "Queue work for a running build session to pick up as it arrives."]
        ],
        "formatTitle": "What each lesson includes",
        "formatEntries": [
          "10–15 minutes", "A video with a real starting state, a demonstration and evidence of the result.",
          "10 minutes", "Guided practice to try the method while the example is fresh.",
          "30 minutes", "Homework on a different problem. Create your own skill, tool or workflow and keep the evidence."
        ],
        "formatCopy": ["Use the coding agent you already work with.", "These are target lengths. Agent generation and evaluation runs can take additional time."],
        "offerCopy": ["$49 · one-time payment", "Start with the published lessons today. One payment includes the remaining lessons as they’re released."],
        "priceTerms": ["price for new buyers", "$99", "after the final lesson is released"],
        "footer": [["Almir Sarajčić", "https://almirsarajcic.com"], ["almir@optimum.ba", "mailto:almir@optimum.ba"], ["About", "/about/"], ["Contact", "/contact/"], ["Privacy", "/privacy/"], ["Website source", "https://github.com/KogenAI/vibecodingforadults.com"]],
        "removed": ["Practical skills for working with coding agents", "A way of working. Made by you.", "Skills. Rules. Workflows.", "Write it. Test it.", "Make it better.", "From repeated instructions to reusable work", "Season one", "Season 1", "Founding access", "preorder", "optional eighth", "The lesson order and examples may evolve", "Bring your own setup", "Learn the method.", "Videos are coming soon", "Free guide"]
      }
      """

  Scenario: The examples use the approved Retina crops across viewports
    Then refresh-course-homepage-with-lesson-examples: the original crops and readable captions appear in order on desktop and mobile
      | label | caption | notice | alt | pixels | cap | sha256 |
      | Lesson 01 · Make your first skill reliable | Agents always do more than we ask them to. I asked for one lesson page. It built a lesson list too. When I write a skill, I try to make the instructions precise enough that the agent can follow them on different tasks without guessing what I meant. | (early.*prototype\|prototype.*early) | (lesson.*list\|list.*lesson) | 1212x756 | 606 | 01ae1c6cace25b2cafefc01e022d62d1edd85a68c7200b3881be836425940f41 |
      | Lesson 02 · Context management for coding agents | I set up a base chat once per project. When I start a new feature, I fork it so I don’t have to explain the project or ask the agent to read the same files again. | | (base.*(chat\|conversation\|project\|feature)\|(chat\|conversation\|project\|feature).*base) | 644x720 | 322 | 1cc41142c120fa44384b7373a6263926e7aff0c86f4110825ca11e344133df44 |

  Scenario: Search previews and agent-readable text match the visible course
    Then refresh-course-homepage-with-lesson-examples: search social and agent output describe the same course
      """
      {
        "origin": "https://vibecodingforadults.com/",
        "brand": "Vibe Coding for Adults",
        "headline": "Build software with coding agents.",
        "markdown": ["Build software with coding agents.", "What you’ll learn", "Context management for coding agents", "You’ll write skills and workflows you can reuse across different apps and features.", "What each lesson includes", "$49 · one-time payment", "Start with the published lessons today. One payment includes the remaining lessons as they’re released."]
      }
      """
