# Reasoning You Can Trust: A Graph of Connections, CausalCoT, and the Blind Test

Large language models have an awkward talent: they imitate reasoning effortlessly. Ask a model to compare two videos step by step—meaning, cultural context, and "three ways it could have failed"—and it will hand back a crisp, persuasive report. Yet how do you know those intermediate steps actually drove its conclusion, rather than serving as stage dressing written on top of an instant guess?

That question goes straight to the core of **Forkcast**. If the goal is to teach AI to think through connections instead of retelling surfaces, we need a way to verify that its reasoning truly runs through a world model rather than backward rationalization.

## Attention Leakage: When a Chain of Thought Is Just Theater

In October 2026, Gabriele Dominici, Teague McMillan, Fazl Barez, Marc Langheinrich, and Martin Gjoreski published *"Causal Chain of Thought: Mitigating Attention Leakage via Context Isolation"* ([arXiv:2610.31639](https://arxiv.org/abs/2610.31639)). They pinpointed a structural flaw in standard chain-of-thought prompting: **attention leakage**.

When a model reasons inside one continuous stream of text, every new token can still attend directly to the entire original prompt and every earlier line. As a result, the final answer can shortcut straight from the input to the conclusion, bypassing the intermediate steps. The reasoning looks thorough, yet if you edit an intermediate step, the final answer often refuses to budge—exposing the step as decoration.

Earlier work on **CounterBench** underscored how fragile counterfactual reasoning remains in modern LLMs: on formal "what if" tasks, many models perform near random chance ([CounterBench, 2025](https://arxiv.org/abs/2502.11008)). That is not a reason to abandon AI; it is a reason to redesign how its reasoning is structured and to test every claim blind.

## What CausalCoT Does—and What It Does Not Do

**CausalCoT** splits model inference into two explicit phases:

1. **A dependency graph (DAG).** The problem is decomposed into smaller sub-questions connected by directed edges: an arrow means the answer to one sub-question feeds into another.
2. **Isolated execution.** Each sub-question runs in its own isolated context. Root nodes see the raw input; every downstream node sees **only the outputs of its direct parents**, never the full original task and never sibling branches.

Across GPQA, MedQA, and the Counterfactual Simulatability Suite, this isolation increased the final answer's sensitivity to changes in intermediate steps by an average of 12 percentage points and up to 21 percentage points over strong baselines, while maintaining comparable accuracy. Just as importantly, the graph lets you edit a single node and recompute only the steps that depend on it.

Here the authors' own caveat (Footnote 1 and Appendix D) is essential: the word *causal* in **CausalCoT** refers to strict computational dependency between reasoning steps, **not causality in the physical or social world**. Context isolation makes reasoning auditable, but it does not by itself prove that the model found the true real-world cause. Nor does the original paper study video or online trends.

## Two Graphs That Must Never Be Confused

To keep Forkcast intellectually clean, we distinguish two separate graphs.

The first is the **causal world-model graph**, taught clearly in Brady Neal's *Introduction to Causal Inference* ([Brady Neal, 4 - Causal Models](https://www.youtube.com/watch?v=AuZu0L0PEgk)). It maps hypothesized real-world causes: a video's meaning, cultural resonance, early viewer behavior, recommendation dynamics, and final reach. In this graph, Pearl's **do-operator** separates active intervention from passive observation, and pitfalls like **M-bias** and colliders warn that conditioning on a downstream variable can distort your conclusion.

We already saw this in Pair A from [Mildly Elsewhere](https://www.youtube.com/@mildlyelsewhere): the hurricane-cows video reached 4,855,090 views with a 1.78% like rate, while the blizzard-calf video reached 50,657 views with a 3.24% like rate. In the world model, like rate is not a cause of reach—it is a likely downstream effect of reaching a wider, colder audience. Treating like rate as proof of "quality" reverses cause and effect.

The second is the **CausalCoT reasoning graph**, which governs which sub-questions inside Forkcast are allowed to see which parent answers so attention cannot leak across steps.

CausalCoT does **not** replace semantic trend analysis—it serves as the scaffolding that keeps the reasoning honest.

## How an Isolated Pair Breakdown Works in Forkcast

Here is how a single pair flows through Forkcast. Every node receives only its direct parents, and internet access is disabled throughout blind evaluation so no node can look up view counts:

1. **Input:** two near-identical videos from the same creator, stripped of all numbers and randomly labeled "Video 1" and "Video 2."
2. **Descriptions (P1, P2):** generated separately. Video 1's description never sees Video 2, preventing subtle tailoring.
3. **Meaning (S1, S2):** each node reads only its own video's description—what conflict drives it, what question stays open, and whether the video resolves that question too early.
4. **Deep meaning and cultural context (M1, M2):** cultural context is analyzed inside each video's deep-meaning node—with no separate "channel week" node and no search for news or politics around the upload date. The model draws on its internal cultural knowledge: which human motives, "cultural pains," and shared intuitions of safety or risk the story activates, and how they read across different cultures.
5. **Differences (D):** the first node where both videos meet. Built directly on M1 and M2, it isolates the semantic and cultural divergence between them.
6. **Three ways it could have failed for both videos (F1.1–F1.3 and F2.1–F2.3):** generated from D for **both** Video 1 and Video 2. Branches are isolated from one another so the model cannot repeat one point in three disguises.
7. **Hypothesis and winner selection (H):** sees **only** the failure branches of both videos. If the final pick relies on anything outside those branches, the gap is immediately visible.
8. **Baseline analysis (B):** a parallel conventional breakdown built directly from descriptions P1 and P2, without counterfactuals or isolation.
9. **Reveal and verification (E):** only here are actual views, likes, and comments unlocked.

This graph also unlocks direct **"what if" interventions inside the model's reasoning**. You can manually edit a single node—say, changing one semantic detail in the hurricane video so the rancher simply reinforces his barn instead of turning the herd loose—and recompute only the downstream nodes. If the final hypothesis refuses to change, that detail was never truly doing causal work in the model's explanation.

## The Blind Test and Open Data

In epistemology, an explanation earns trust by surviving contact with reality without hints. Forkcast's evaluation plan is therefore built as a strict blind test:

1. Collect pairs of near-identical pieces under fixed rules (same creator, same format, close upload dates, large performance gap).
2. Hide views, likes, and comments completely—and keep internet access off.
3. Run each pair twice: once through the conventional baseline and once through the isolated graph with "three ways it could have failed."
4. Present every pair in both orders (A–B and B–A) to rule out position bias, logging every prediction before unlocking the numbers.
5. Compare how often each method identifies the real winner.

Open datasets already make this testable at scale. The **Upworthy Research Archive** offers thousands of randomized headline A/B tests—near-identical framings of the same story with measured click-through differences ([GitHub data](https://github.com/natematias/upworthy-archive), [archive overview](https://upworthy.natematias.com/about-the-archive.html)). For short-form video, the open **TikTok Creator and Video Engagement** dataset provides 209,543 videos across 1,872 creators with daily view counts for the first 30 days (CC BY-NC 4.0 for non-commercial research: [Hugging Face](https://huggingface.co/datasets/lingbow/tiktok-video-engagement-200k)).

## Where the Project Stands

It matters to state the status plainly. **Forkcast** now has working code. The graph, the two blind modes, the intervention on the cultural reading in M1, and the public site are in the open repository. It is not a fine-tuned model. Fine-tuning only makes sense later, once hundreds of verified pairs exist and the reasoning architecture itself has proven it outperforms surface summary.

On 19 December 2026, the first live blind run went through Grok 4.7 in strict blind mode. It compared two Zack D. Films shorts about why bees die after they sting. Forkcast's hypothesis chose the video with about 116 million views. The conventional breakdown of hook, structure, and pace chose the other video, with about 13 million views.

This first test has clear limits:

- It covers a single pair, so one correct choice does not show how often the method is right.
- The model received only each video's title, channel, and up to four public preview frames. It did not see the moving video, hear the sound, or read a transcript.
- The videos were published far apart, on 1 July 2023 and 26 January 2025. The more viewed video is also the older one, so the time it has been online may explain part of the gap.
- The pair was presented in one order only. The evaluation plan calls for both orders, to rule out a preference for the first position.
- The check step did not score this pair, because its view counts were not stored for the check. The result was compared with the view counts separately.
- Viewer comments stayed closed in strict mode, so the cultural reading was not compared with how viewers responded.
- The intervention that replaces the cultural reading in M1 was not run on this pair, so this run does not yet show whether the final choice depends on that step.

The Grok grant would help me correct these limits. With it I plan to run the blind test on many pairs, including videos from different creators and different cultural contexts; present each pair in both orders; give the model fuller material from each video; score every result against the real view counts; and test interventions on intermediate steps. The larger aim is to connect meanings, cultural pains, and the cultural experience of different countries into one web of relations, so that a model learns to think through connections rather than retell surfaces, and to see videos as a person sees them.

Still, the shift in mindset is already clear: stop asking machines to write flattering stories after the numbers are in, and teach them to see the branching tree of what could have failed, the cultural web behind the scene, and the real weight of every assumption.

## Sources

- Dominici G., McMillan T., Barez F., Langheinrich M., Gjoreski M. Causal Chain of Thought: Mitigating Attention Leakage via Context Isolation, 2026: https://arxiv.org/abs/2610.31639
- CounterBench: A Benchmark for Counterfactual Reasoning in Large Language Models, 2025: https://arxiv.org/abs/2502.11008
- Brady Neal. 4 - Causal Models, Introduction to Causal Inference: https://www.youtube.com/watch?v=AuZu0L0PEgk
- Mildly Elsewhere (Pair A): https://www.youtube.com/shorts/Wdak3qXjY5A and https://www.youtube.com/shorts/2pae7WRHT-c
- Upworthy Research Archive: https://github.com/natematias/upworthy-archive
- Upworthy Research Archive overview: https://upworthy.natematias.com/about-the-archive.html
- TikTok Creator and Video Engagement (200K): https://huggingface.co/datasets/lingbow/tiktok-video-engagement-200k
- Lake B. M., Ullman T. D., Tenenbaum J. B., Gershman S. J. Building Machines That Learn and Think Like People, 2017: https://arxiv.org/abs/1604.00289
