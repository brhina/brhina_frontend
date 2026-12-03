export function getRouteStarterFallback(
  pathname = '/',
  isStaff = false,
): string[] {
  if (isStaff && pathname.startsWith('/dashboard')) {
    return [
      'Summarize active CRM leads and average qualification score',
      'Check platform health across PostgreSQL, Redis, and BullMQ',
      'Show 30-day visitor analytics and conversion funnel',
      'Review recent audit log activity',
    ];
  }
  if (pathname.startsWith('/services')) {
    return [
      'Compare Veyroo Tech core engineering services and timelines',
      'Which services cover AI & cloud architecture?',
      'How does Veyroo scope and price custom engagements?',
    ];
  }
  if (pathname.startsWith('/consultations')) {
    return [
      'What corporate training workshops are currently scheduled?',
      'How do I book an architecture discovery consultation?',
      'Tell me about the Production GenAI & LLM Workshop',
    ];
  }
  if (pathname.startsWith('/careers')) {
    return [
      'Which engineering roles are currently open?',
      'What tech stack and benefits does Veyroo offer?',
      'Are remote engineering roles available?',
    ];
  }
  if (pathname.startsWith('/blog') || pathname.startsWith('/case-studies')) {
    return [
      'Summarize recent architecture case studies and metrics',
      'What technical topics are covered in the Veyroo blog?',
      'Show client outcomes in AI and distributed systems',
    ];
  }
  return [
    'What services and enterprise solutions does Veyroo Tech offer?',
    'Show recent case studies and measurable client results',
    'Which engineering roles are currently hiring?',
    'Help me scope a project or book a consultation',
  ];
}
