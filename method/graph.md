# Forkcast pair graph

The step order is fixed. Inside a step the model may write clarifying questions. They are stored in the log. Each step sees only its parents. CausalCoT here means that procedural dependence, not causality in the world.

Node C (moment and channel week) is omitted. Cultural context is read in M1 and M2. News and politics are not added.

```
Input → P1 → S1 → M1 ┐
Input → P2 → S2 → M2 ┴→ D
D → F1.1 F1.2 F1.3 ┐
D → F2.1 F2.2 F2.3 ┴→ H → E → R
P1, P2 → B → E
Input → T ⇢ R
```

- P1, P2: neutral description of one video.
- S1, S2: meaning of that video.
- M1, M2: deep meaning and cultural context. A hypothesis. Country is marked uncertain when it cannot be told.
- D: differences in meaning, form, and cultural context.
- F1.1–F1.3 and F2.1–F2.3: one counterfactual failure path each. A path is a way the video could have failed to gain reach, and why that branch did not happen.
- H: chooses the video expected to reach more people, seeing only the six paths.
- B: plain hook, structure, and pace, from P1 and P2.
- T: comments. Strict mode does not open them. Traces-after opens them only after H is recorded.
- E: the view-count key is opened here.
- R: report and the fact that the log exists.

Replacing M1 by hand reruns D, the six F nodes, H, E, and R.

Blind steps are called without web search or other tools.
