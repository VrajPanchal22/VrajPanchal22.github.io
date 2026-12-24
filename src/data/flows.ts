export interface Step { layer: string; tool: string; text: string; failText?: string }
export interface Flow { id: string; label: string; action: string; done: string; steps: Step[] }

/** Stories for the demo in the hero. They run in the browser and call no real service. */
export const flows: Flow[] = [
  {
    id: "signin",
    label: "Sign in",
    action: "Sign in",
    done: "Signed in. The dashboard opens.",
    steps: [
      { layer: "Screen", tool: "React", text: "Checks the form before sending anything" },
      { layer: "API", tool: "NestJS", text: "Validates the request and applies the rules" },
      { layer: "Database", tool: "PostgreSQL", text: "Finds the account and checks the password", failText: "Lost the connection, so it reconnects and tries again" },
      { layer: "Cloud", tool: "AWS", text: "Logs the sign-in, so problems can be traced" },
    ],
  },
  {
    id: "pay",
    label: "Make a payment",
    action: "Pay now",
    done: "Paid once. The receipt is on its way.",
    steps: [
      { layer: "Screen", tool: "Next.js", text: "Locks the button, so nobody pays twice" },
      { layer: "API", tool: ".NET", text: "Checks the amount and creates one payment" },
      { layer: "Payment provider", tool: "Integration", text: "Takes the payment", failText: "No answer, so it waits a moment and tries again" },
      { layer: "Cloud", tool: "AWS", text: "Saves the result and emails the receipt" },
    ],
  },
  {
    id: "review",
    label: "Review code",
    action: "Open a pull request",
    done: "Feedback posted on the pull request.",
    steps: [
      { layer: "API", tool: "NestJS", text: "Confirms the request really came from GitHub" },
      { layer: "Queue", tool: "Redis", text: "Lines up the review, so nothing has to wait" },
      { layer: "AI service", tool: "Python", text: "Reads the changes and writes comments", failText: "Gemini is down, so it switches to OpenRouter" },
      { layer: "Database", tool: "PostgreSQL", text: "Saves the findings for the dashboard" },
    ],
  },
];
