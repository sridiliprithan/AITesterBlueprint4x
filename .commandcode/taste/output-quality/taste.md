# Taste & Preferences — Output Quality

- Expects generated artifacts (e.g., test cases) to be enterprise-grade and immediately usable by the target system (Jira-ready): complete required fields in a fixed order, explicit `---` separators between items, numbered steps, indented bullet lists, specific test data — not loose, flattened, or run-on text. Confidence: 0.9
- Wants generated output to match a user-provided format example exactly — field order, indentation, and cosmetic details like blank lines around separators. Prefers the example to be embedded verbatim as a few-shot format reference in the prompt to guarantee this. Confidence: 0.7
- Considers weak or truncated LLM output unacceptable; for quality-sensitive generation prefers a capable model with a generous token limit over small/fast defaults, so structure is preserved and nothing is cut off. Confidence: 0.7
