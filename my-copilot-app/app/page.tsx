'use client';
import { CopilotSidebar, CopilotChat, CopilotPopup,useRenderTool } from "@copilotkit/react-core/v2"; 
import { z } from "zod";
import { useFrontendTool } from "@copilotkit/react-core/v2"
// Define the state of the agent, should match the working memory of your Mastra Agent.
// ...
import { useAgent } from "@copilotkit/react-core/v2";
import { useAgentContext } from "@copilotkit/react-core/v2"; 
import { useState } from 'react';
import { useInterrupt } from "@copilotkit/react-core/v2"; 

type AgentState = {
  language: "english" | "spanish";
}


export default function Page() {

  useRenderTool({
    name: "weatherInfo",
    render: ({ status, args }) => {
      return (
        <p className="text-gray-500 mt-2">
          {status !== "complete" && "Calling weather API..."}
          {status === "complete" &&
            `Called the weather API for ${args.location}.`}
        </p>
      );
    },
  });

  useFrontendTool({
    name: "sayHello",
    description: "Say hello to the user",
    parameters: z.object({
      name: z.string().describe("The name of the user to say hello to"),
    }),
    handler: async ({ name }) => {
      alert(`Hello, ${name}!`);
      return `Said hello to ${name}!`;
    },
  });

   // Create colleagues state with some sample data
    const [colleagues, setColleagues] = useState([
        { id: 1, name: "John Doe", role: "Developer" },
        { id: 2, name: "Jane Smith", role: "Designer" },
        { id: 3, name: "Bob Wilson", role: "Product Manager" }
    ]);
    // Define agent context
    useAgentContext({
        description: "The current user's colleagues",
        value: colleagues,
    });


    useInterrupt({
    agentId: "myAgent",
    render: ({ event, resolve }) => {
      const { action } = event.value.suspendPayload;
      return (
        <div>
          <p>{action}</p>
          <button onClick={() => resolve({ confirmed: true })}>
            Approve
          </button>
          <button onClick={() => resolve({ confirmed: false })}>
            Reject
          </button>
        </div>
      );
    },
  });

   

 const { agent } = useAgent({
    agentId: "myAgent",
    // optionally provide a type-safe initial state
    initialState: { language: "english" }
  });

   const toggleLanguage = () => {
    agent.setState({ language: agent.state?.language === "english" ? "spanish" : "english" }); 
  };


  return (
    <main>
      <h1>Your App</h1>
       <p>Language: {agent.state?.language}</p>
       <button onClick={toggleLanguage}>Toggle Language</button>
      <CopilotChat
  // Style slots with Tailwind classes
  input={{
    textArea: "text-blue-500",
    sendButton: "bg-blue-600 hover:bg-blue-700",
  }}
  // Customize nested message slots
  messageView={{
    assistantMessage: "bg-blue-50 rounded-xl p-2",
    userMessage: "bg-blue-100 rounded-xl",
  }}
/>
    </main>
  );
}


// =============================== STATE RENDERING CODE =======================================

// type AgentState = {
//   searches: {
//     query: string;
//     done: boolean;
//   }[];
// };

// export default function Page() {

//   // styles omitted for brevity
//   useAgent({
//     agentId: "myAgent",
//     render: ({ state }) => (
//       <div>
//         {state.searches?.map((search, index) => (
//           <div key={index}>
//             {search.done ? "✅" : "❌"} {search.query}{search.done ? "" : "..."}
//           </div>
//         ))}
//       </div>
//     ),
//   });

//   const { agent } = useAgent({
//     agentId: "myAgent",
//   })


//   return (
//     <main>
//       <h1>Your App</h1>
//       <div className="flex flex-col gap-2 mt-4">
//         {agent.state?.searches?.map((search, index) => (
//           <div key={index} className="flex flex-row">
//             {search.done ? "✅" : "❌"} {search.query}
//           </div>
//         ))}
//       </div>
//       <CopilotChat/>
//     </main>
//   );
// }