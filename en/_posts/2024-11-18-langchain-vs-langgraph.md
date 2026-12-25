---
title: LangChain vs. LangGraph
description: "LangChain suits work that runs in a fixed order, LangGraph suits work that loops and branches. LangChain's agents now run on top of LangGraph."
date: 2024-11-18 21:47:00 +0900
updated: 2026-12-25
tags: [llm, ai]
ref: langchain-vs-langgraph
original: https://zenoahn.tistory.com/130
---

Both are frameworks for building applications with large language models (LLMs). **If the work flows in a fixed order, use LangChain. If it loops back or branches depending on the situation, use LangGraph.**

{% include fig/chain-vs-graph.svg %}

| | LangChain | LangGraph |
| --- | --- | --- |
| Focus | Connecting models, tools and data easily | Controlling the execution flow and state yourself |
| Structure | Chains and prebuilt agents | A graph of nodes and edges |
| State | Mostly the conversation history | Defined in any shape you want and shared by all nodes |
| Good for | Search → summarize → answer | Review and rewrite, human approval, multiple agents working together |

## LangChain

It collects the parts you often need when building something with a language model.

- **Models**: call language models from different companies in the same way.
- **Document loaders and text splitters**: read in data and split it into small pieces.
- **Tools**: functions the model can call.
- **Chains**: pass the output of one step to the next step as input.

You connect a chain with `|`.

```python
from langchain.chat_models import init_chat_model
from langchain_core.output_parsers import StrOutputParser
from langchain_core.prompts import ChatPromptTemplate

prompt = ChatPromptTemplate.from_template("Summarize this text in three sentences.\n\n{text}")
model = init_chat_model("model name")

chain = prompt | model | StrOutputParser()
print(chain.invoke({"text": "..."}))
```

## LangGraph

You lay out the workflow as a graph.

- **Node**: a function that does some work.
- **Edge**: which node to go to next. It can depend on a condition.
- **State**: data that every node reads and updates.

Here is a flow that writes an answer, reviews it, and rewrites it if it isn't good enough.

```python
from typing import TypedDict

from langgraph.graph import END, START, StateGraph


class State(TypedDict):
    question: str
    attempts: int
    answer: str


def write(state: State):
    attempts = state["attempts"] + 1
    return {"attempts": attempts, "answer": f"Answer {attempts}"}    # call the LLM here


def review(state: State):
    return END if state["attempts"] >= 3 else "write"    # rewrite if it isn't good enough


builder = StateGraph(State)
builder.add_node("write", write)
builder.add_edge(START, "write")
builder.add_conditional_edges("write", review)
graph = builder.compile()

result = graph.invoke({"question": "What is LangGraph?", "attempts": 0, "answer": ""})
print(result["answer"])    # Answer 3
```

"Try again if it isn't good enough" is hard to express with a chain. LangGraph can also save the state and resume later, so you can build flows that stop and wait for a person's approval.

## They aren't competitors

When I first wrote this post in 2024, I described it as a choice between the two. Since LangChain 1.0 came out in 2025, the relationship has been clear. LangChain's agents run **on top of LangGraph**.

```python
from langchain.agents import create_agent


def get_weather(city: str) -> str:
    """Return the weather in a city."""
    return f"It's sunny in {city}"


agent = create_agent(model="model name", tools=[get_weather])
agent.invoke({"messages": [{"role": "user", "content": "What's the weather in Seoul?"}]})
```

What `create_agent` builds is a LangGraph graph. The loop where the model calls a tool, looks at the result and thinks again comes ready-made.

## Which one to start with

1. If one or two model calls get the job done, you don't need either. The model provider's own library is enough.
2. For an ordinary agent that uses tools, start with LangChain's `create_agent`.
3. If you need to control the flow yourself, drop down to LangGraph. Examples are mixing fixed steps with open-ended ones, or several agents sharing state.
