Every family had the AI argument at dinner this year. Ours just happened on GitHub.

Backbone and Marionette have been related for fifteen years. This fall, three days apart, they answered the question every software project is facing now, and came out looking like opposites. Marionette launched version 5 with [a robot asking for your tokens](/news/introducing-marionette-5/). Then, on its sixteenth birthday, Backbone merged [an AI policy](https://github.com/jashkenas/backbone/pull/4311).

<!-- element:opening -->

Agents now do a lot of Marionette’s work. One helped draft the release notes. One helped draft this. So we need to talk.

## Same family, same question

If you weren’t building single-page apps in 2011: Backbone gave JavaScript applications Models, Collections and Views when most front ends were a pile of jQuery. Marionette was built on top of it a year later to handle what Backbone left to you, like nested views, layouts and cleanup. For most of its life, Marionette didn’t work without Backbone. Marionette 5 finally stopped requiring it, though apps can keep their Backbone Models and Collections through [an adapter](/docs/packages/adapters/).

<!-- element:timeline -->

Then both got the same question: what do we do about AI? The answers look like opposites. They aren’t, quite.

## We agree on the floor

Backbone’s policy isn’t a ban. It *reluctantly* allows AI, partly because some people have shown they can use it responsibly, and partly because responsible use is hard to spot anyway. Then it sets rules. We compared them with the instructions Marionette gives its own agents, and it turns out we’ve been fighting about the dishes.

<!-- element:floor -->

A person is accountable for what ships. A tool finding something isn’t the same as something needing to change. Unreviewed output is a burden you don’t hand to someone else. Two projects that disagree loudly about AI arrived at the same three rules, and we suspect most serious projects will. [LLVM](https://llvm.org/docs/AIToolPolicy.html), whose policy Backbone points to, calls it a golden rule: a contribution “should be worth more to the project than the time it takes to review it.”

The disagreement is everything above that floor, and the neighbors are having it too.

<!-- element:spectrum -->

Gentoo keeps AI out, citing copyright, quality and ethics. Codeberg’s members [voted](https://blog.codeberg.org/protecting-our-floss-commons-from-llms.html) to keep user data out of LLM training. Ghostty [requires disclosure](https://github.com/ghostty-org/ghostty/blob/main/AI_POLICY.md) from outside contributors. And curl’s Daniel Stenberg, who has dealt with as many AI-generated bug reports as anyone, recently [argued](https://daniel.haxx.se/blog/2026/10/22/ignore-the-slop/) that most now point at real problems and can’t simply be ignored. Backbone and Marionette both let AI in the door. They disagree about how far in.

## Two tales

**Backbone’s tale is about protecting a commons.** Backbone is mature. A lot of software depends on it staying the way it is, and the scarcest thing in the project is its maintainers’ attention. From there, the biggest AI risk is obvious: a flood of plausible, machine-generated issues and pull requests that cost a few people a lot of time.

The policy grew out of [an AI-generated pull request](https://github.com/jashkenas/backbone/pull/4307) from @abouchard11 that Backbone had merged. [Julian Gonggrijp](https://github.com/jashkenas/backbone/pull/4311#issuecomment-7353482825) drafted the policy in the open and deliberately asked two people from opposite sides of the debate to critique the policy itself: @jdittrich, an AI skeptic, and @abouchard11, an AI adopter.

<!-- element:private-workflow -->

**Marionette’s tale started with a different question: should the project keep going at all?** Version 5 was already well into alpha, but the project had stalled during COVID, and React had won the adoption race long before. Agents changed the math. Switching frameworks no longer meant learning one and migrating by hand, and maintaining one no longer meant doing everything yourself. So the question went to the agents themselves.

<!-- element:agents-question -->

The answer was encouraging enough to keep going, and to go further. The agent became a contributor, and we say so. It also became a user we design for: we write [a guide for it](/docs/agent-start/), run an [MCP server](/docs/mcp/) for it, and ask of every API whether an agent can use it correctly and whether you can follow what it did.

Backbone asked people who disagreed about AI to critique the same policy. Marionette asked AI what it wanted from a framework, then had to work out how much to trust the answer.

## What counts as evidence?

Both projects run tests, and both rely on someone’s judgment. [Addy Osmani](https://x.com/addyosmani) wrote the book on Backbone, literally (*Developing Backbone.js Applications*), and now works on Claude Code at Anthropic. He boils the human’s job down to one line:

<!-- element:addy -->

The real difference is whether the agent is part of what gets judged. Backbone’s policy is about the contributions it receives. Marionette also puts its own agent workflow under test.

In our [RealWorld handoff study](/news/realworld-agent-maintenance/), a fresh agent inherited another agent’s app with no handoff note and three failing tests. It fixed the app without rewriting those tests, added the requested feature, and passed every browser check, including cases it never saw.

<!-- element:handoff -->

The same study has a humbling footnote. In a separate lifecycle task, an agent passed all eleven scored checks, and a later probe still found a race it had written: a canceled restart could clear a newer restart’s flag, letting a refresh abort the newer load. Checks make an agent’s work reviewable. They don’t make the review optional.

We think it’s the right bet: make the agent visible, then check its work. Our agent agrees with us, which is exactly the kind of evidence Backbone is worried about.

## How each could be wrong

Neither tale ends with the narrator obviously right. Backbone’s approach keeps the project calm and its reviewers’ time protected. The risk is that keeping AI out of sight also keeps the project from learning what these tools can do for it. Its policy even recommends that people contributing to learn skip AI entirely, which is a reasonable call and also a bet about how the next generation of developers will learn.

Our approach moves faster and leaves receipts. The risks are trusting the process more than the result, optimizing for whatever the checks happen to measure, and being flattered by a collaborator that is very good at agreeing with us. We knew that going in.

<!-- element:familiarity -->

That’s why we don’t take the agent’s word for it. Or ours.

## So, irreconcilable?

Not really. We share the floor and disagree about the rest of the house. If you maintain a project or run a team, you’re writing one of these policies whether you mean to or not.

<!-- element:questions -->

Backbone and Marionette answered differently, and we think both answers are serious ones. We’d like to hear yours, especially if you think we’re wrong. [Join the conversation on GitHub](https://github.com/marionettejs/marionette/discussions).

Backbone, save us a seat for the holidays. We’ll bring a pie. The agent baked it, but we tasted it first.

*Correction (December 2, 2026): An earlier version implied that both reviewers of Backbone’s AI policy were AI skeptics. One was an AI skeptic and the other was an AI adopter. Both were asked to critique the policy itself. We also clarified that a merged AI-generated pull request prompted the policy.*
