# Seeded Time-Lapse Video Proof Workflow

To claim high-value bounties (especially logic/RCL milestone bounties) in the Screeps Bounty Arena, we require a verifiable video proof. A time-lapse video allows maintainers to quickly visually verify your bot's behavior, while the included configuration ensures reproducibility.

## Workflow Requirements

1. **Capture a Time-Lapse Video:**
   - Record your bot executing on a local or private server.
   - Use speeding tools (e.g. video editor, Screeps client speed settings, or OBS time-lapse filters) to compress the run to **10–60 seconds**.
   - Ensure the UI (specifically the RCL indicator and tick counter) is visible.

2. **Host the Video:**
   - Attach the \`.mp4\`/\`.webm\` directly to your GitHub PR description (drag and drop).
   - *Alternatively*, upload it as an unlisted YouTube video and link it in the PR.

3. **Include the Reproducibility Block:**
   - You must include the exact parameters used to generate the run so maintainers can reproduce it.

## Example PR Evidence Block

Copy and paste this template into your PR description, filling out all fields:

\`\`\`markdown
### Time-Lapse Video Proof

[**Video Link / Attachment Here**]

### Reproducibility Configuration
- **Commit SHA Tested:** \`a1b2c3d4e5f6g7h8i9j0\`
- **Simulation/Private-Server Seed:** \`screeps-bounty-arena:server-seed-2026\`
- **Spawn Seed / Config:** \`aggressive\`
- **Room Seed:** \`W1N1-seed-A\`
- **Resulting RCL:** \`4\`
- **Ticks Elapsed:** \`1500\`
\`\`\`
