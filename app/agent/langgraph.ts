import { ChatOpenAI } from "@langchain/openai";
import { ChatPromptTemplate, MessagesPlaceholder } from "@langchain/core/prompts";
import { StateGraph, START, END, Annotation } from "@langchain/langgraph";
import { AIMessage, BaseMessage, HumanMessage, SystemMessage } from "@langchain/core/messages";

// 1. State Definition (TypedDict -> Annotation)
export const GraphState = Annotation.Root({
    messages: Annotation<BaseMessage[]>({
        reducer: (x, y) => x.concat(y),
        default: () => [],
    }),
});

// 2. LLM Initialization
const llm = new ChatOpenAI({
    model: "gpt-4o-mini",
    temperature: 0.7,
});

// 3. Prompt Setup
const systemPromptTemplate = `You are a helpful assistant.
If you don't know the answer, just say that you don't know, don't try to make up an answer.
Your name is Nico. You are a male assistant.`;

const prompt = ChatPromptTemplate.fromMessages([
    ["system", systemPromptTemplate],
    new MessagesPlaceholder("messages"),
]);

// 4. Node Functions
const handleUserInput = async (state: typeof GraphState.State) => {
    const chain = prompt.pipe(llm);
    const response = await chain.invoke({ messages: state.messages });
    return { messages: [response] };
};

// 5. Graph Construction
const workflow = new StateGraph(GraphState)
    .addNode("handle_user_input", handleUserInput)
    .addEdge(START, "handle_user_input")
    .addEdge("handle_user_input", END);

// 6. Compile
export const graph = workflow.compile();
