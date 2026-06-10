export function triviaPrompt(input: {
  count: number;
  eventTitle: string;
  homeTeam: string;
  awayTeam: string;
  venue: string;
}) {
  return `You are creating basketball trivia for a live FERWABA basketball fan engagement event in Rwanda.

Generate ${input.count} multiple-choice basketball trivia questions.

Context:
Event: ${input.eventTitle}
Home team: ${input.homeTeam}
Away team: ${input.awayTeam}
Venue: ${input.venue}

Requirements:
- Questions must be fan-friendly.
- Include basketball rules, African basketball, and general basketball culture.
- Avoid sensitive, political, or controversial topics.
- Each question must have exactly 4 options.
- Only one answer is correct.
- Return JSON only using the required schema.`;
}

export function predictionsPrompt(input: { count: number; homeTeam: string; awayTeam: string; venue: string }) {
  return `Generate ${input.count} fan prediction questions for a basketball match.

Context:
Home team: ${input.homeTeam}
Away team: ${input.awayTeam}
Venue: ${input.venue}

Requirements:
- Questions should be simple and fun.
- Include low-risk, medium-risk, and high-risk predictions.
- Each question should have 2 to 5 answer options.
- Assign points between 5 and 50.
- Return JSON only using the required schema.`;
}

export function questPrompt(input: { count: number; eventTitle: string; venue: string; sponsorName: string }) {
  return `Generate ${input.count} venue-based fan missions for a basketball game fan zone.

Context:
Event: ${input.eventTitle}
Venue: ${input.venue}
Sponsor: ${input.sponsorName}

Requirements:
- Missions must be easy to complete using QR codes.
- Include sponsor booth traffic.
- Include one social media action.
- Include one basketball knowledge task.
- Include one gaming-related task.
- Return JSON only using the required schema.`;
}
