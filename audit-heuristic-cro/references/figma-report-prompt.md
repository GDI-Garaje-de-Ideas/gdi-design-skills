# Phase 2 — Write Audit Report to Figma
# Paste this into Claude Code (with the Figma MCP plugin connected)
# Replace <PASTE_JSON_HERE> with the JSON output from Phase 1

---

You are writing a UX & CRO audit report to a Figma template.

## Figma file

File key: NGYnyQBNll9HdpuqRixruY

## Audit data

<PASTE_JSON_HERE>

## Instructions

1. Read the audit JSON above
2. Show me a summary of the findings (issue count, severity breakdown, dimension scores)
3. Wait for my approval before writing anything to Figma
4. Once I approve, write the full report to Figma:
   - One slide per issue: title, severity pill, heuristic tags, problem description, CRO impact, fix recommendations
   - Update the Dimensions slide with the scores from the JSON

## Severity colours

- CRITICAL → red   #E53E3E
- MAJOR    → amber #DD6B20
- MINOR    → blue  #3182CE

## Scoring rules

- Any CRITICAL issue in a dimension → score 3/10
- Multiple MAJOR issues in a dimension → score 4/10
- Single MAJOR issue → score 5/10
- MINOR issues only → score 6–7/10
- No issues → score 8–9/10
