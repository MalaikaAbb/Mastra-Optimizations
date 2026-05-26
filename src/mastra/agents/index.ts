// ================================================ QUICKSTART, TOOL RENDERING, INTERRUPTS, READING/WRITING AGENT STATE, READABLES ========================================================

import { openai } from "@ai-sdk/openai";
import { Agent } from "@mastra/core/agent";
import { LibSQLStore } from "@mastra/libsql";
import { z } from "zod";
import { createTool } from "@mastra/core/tools";
import { Memory } from "@mastra/memory";

// 1. Define the agent state schema
export const AgentStateSchema = z.object({
  language: z.enum(["english", "spanish"]),
});

// 2. Infer the agent state type from the schema
export const AgentState = z.infer<typeof AgentStateSchema>;

export const weatherInfo = createTool({
  id: "weatherInfo",
  inputSchema: z.object({
    location: z.string(),
  }),
  description: `Fetches the current weather information for a given location`,
  execute: async ({ location }) => {
    // Tool logic here (e.g., API call)
    console.log("Using tool to fetch weather information for", location);
    return { temperature: 20, conditions: "Sunny" }; // Example return
  },
});

export const confirmActionTool = createTool({
  id: "confirm-action",
  description: "Ask the user to confirm before performing a critical action",
  inputSchema: z.object({
    action: z.string().describe("Description of the action to confirm"),
  }),
  outputSchema: z.object({ confirmed: z.boolean() }),
  suspendSchema: z.object({ action: z.string() }), 
  resumeSchema: z.object({ confirmed: z.boolean() }), 
  execute: async (inputData, context) => {
    const { resumeData, suspend } = context?.agent ?? {};
    // First execution: pause and ask for confirmation
    if (!resumeData) {
      return suspend?.({ action: inputData.action });
    }
    // Resumed: the user has responded
    return { confirmed: resumeData.confirmed };
  },
});

// 3. Create the agent
export const myAgent = new Agent({
  name: "Language Agent",
  model: openai("gpt-5.4"),
  instructions: ({ requestContext }) => {
        const aguiContext = requestContext.get('ag-ui')?.context;
        const colleaguesContextItem = aguiContext?.find(contextItem => contextItem.description === "The current user's colleagues")
        return `
            You are a helpful assistant that can help emailing colleagues.
            The user's colleagues are: ${JSON.stringify(colleaguesContextItem?.value, null, 2)}
        `
    },
  tools: [confirmActionTool, weatherInfo],
  memory: new Memory({
    storage: new LibSQLStore({ id: "mastra-storage", url: ":memory:" }),
    options: {
      workingMemory: {
        enabled: true,
        schema: AgentStateSchema,
      },
    },
  }),
});



// ============================================== STATE RENDERING CODE ======================================================


// import { openai } from "@ai-sdk/openai";
// import { Agent } from "@mastra/core/agent";
// import { LibSQLStore } from "@mastra/libsql";
// import { z } from "zod";
// import { Memory } from "@mastra/memory";
// import { createTool } from "@mastra/core/tools";

// // Define the agent state schema
// const AgentStateSchema = z.object({
//   searches: z.array(
//     z.object({
//       query: z.string(),
//       done: z.boolean(),
//     })
//   ).default([]),
// });

// export type AgentState = z.infer<typeof AgentStateSchema>;

// // Create tools that update working memory
// const addSearch = createTool({
//   id: "addSearch",
//   inputSchema: z.object({
//     query: z.string(),
//   }),
//   description: "Add a search to the agent's list of searches",
//   execute: async ({ query }) => {
//     // Tool implementation - working memory is automatically updated
//     return { success: true, query };
//   },
// });

// export const myAgent = new Agent({
//   name: "Search Agent",
//   model: openai("gpt-5.4"),
//   instructions: `
//     You are a helpful assistant for storing searches.

//     IMPORTANT:
//     - Use the addSearch tool to add a search to the agent's state
//     - ONLY USE THE addSearch TOOL ONCE FOR A GIVEN QUERY
//   `,
//   tools: {
//     addSearch,
//   },
//   memory: new Memory({
//     storage: new LibSQLStore({ id: "mastra-storage", url: ":memory:" }),
//     options: {
//       workingMemory: {
//         enabled: true,
//         schema: AgentStateSchema,
//       },
//     },
//   }),
// });