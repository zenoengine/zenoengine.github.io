---
title: LangChain과 LangGraph의 차이
description: LangChain은 정해진 순서로 이어지는 작업에, LangGraph는 되돌아가고 갈라지는 작업에 맞습니다. 지금은 LangChain의 에이전트도 LangGraph 위에서 동작합니다.
date: 2024-11-18 21:47:00 +0900
updated: 2026-12-25
tags: [llm, ai]
ref: langchain-vs-langgraph
original: https://zenoahn.tistory.com/130
---

둘 다 언어 모델(LLM)로 애플리케이션을 만드는 프레임워크입니다. **정해진 순서대로 흘러가면 LangChain, 상황에 따라 되돌아가거나 갈라지면 LangGraph**가 맞습니다.

{% include fig/chain-vs-graph.svg %}

| | LangChain | LangGraph |
| --- | --- | --- |
| 초점 | 모델, 도구, 자료를 쉽게 연결한다 | 실행 흐름과 상태를 직접 정한다 |
| 구조 | 체인, 미리 만들어진 에이전트 | 노드와 엣지로 된 그래프 |
| 상태 | 주로 대화 기록 | 원하는 모양으로 정의하고 모든 노드가 함께 쓴다 |
| 어울리는 일 | 자료 찾기 → 요약 → 답변 | 검토하고 다시 쓰기, 사람의 승인, 여러 에이전트의 협업 |

## LangChain

언어 모델로 무언가를 만들 때 자주 필요한 부품을 모아 두었습니다.

- **모델**: 회사마다 다른 언어 모델을 같은 방법으로 부른다.
- **문서 로더와 텍스트 분리기**: 자료를 읽어 와 작은 조각으로 나눈다.
- **도구**: 모델이 부를 수 있는 함수.
- **체인**: 앞 단계의 출력을 다음 단계의 입력으로 잇는다.

체인은 `|`로 잇습니다.

```python
from langchain.chat_models import init_chat_model
from langchain_core.output_parsers import StrOutputParser
from langchain_core.prompts import ChatPromptTemplate

prompt = ChatPromptTemplate.from_template("다음 글을 세 문장으로 요약해 줘.\n\n{text}")
model = init_chat_model("모델 이름")

chain = prompt | model | StrOutputParser()
print(chain.invoke({"text": "..."}))
```

## LangGraph

작업의 흐름을 그래프로 그립니다.

- **노드(node)**: 일을 하는 함수.
- **엣지(edge)**: 다음에 갈 노드. 조건에 따라 달라지게 할 수 있다.
- **상태(state)**: 모든 노드가 읽고 고치는 자료.

답변을 쓰고 검토해서, 부족하면 다시 쓰는 흐름은 이렇게 만듭니다.

```python
from typing import TypedDict

from langgraph.graph import END, START, StateGraph


class State(TypedDict):
    question: str
    attempts: int
    answer: str


def write(state: State):
    attempts = state["attempts"] + 1
    return {"attempts": attempts, "answer": f"{attempts}번째 답변"}    # 여기서 LLM을 부른다


def review(state: State):
    return END if state["attempts"] >= 3 else "write"    # 부족하면 다시 쓴다


builder = StateGraph(State)
builder.add_node("write", write)
builder.add_edge(START, "write")
builder.add_conditional_edges("write", review)
graph = builder.compile()

result = graph.invoke({"question": "LangGraph란?", "attempts": 0, "answer": ""})
print(result["answer"])    # 3번째 답변
```

체인으로는 "부족하면 다시"를 표현하기 어렵습니다. LangGraph는 상태를 저장해 두었다가 나중에 이어서 실행할 수도 있어서, 중간에 사람의 승인을 기다리는 흐름도 만들 수 있습니다.

## 둘은 경쟁 관계가 아니다

이 글을 처음 쓴 2024년에는 둘 중 하나를 고르는 것처럼 정리했습니다. 2025년에 나온 LangChain 1.0부터는 관계가 분명해졌습니다. LangChain의 에이전트가 **LangGraph 위에서** 동작합니다.

```python
from langchain.agents import create_agent


def get_weather(city: str) -> str:
    """도시의 날씨를 알려 준다."""
    return f"{city}은 맑음"


agent = create_agent(model="모델 이름", tools=[get_weather])
agent.invoke({"messages": [{"role": "user", "content": "서울 날씨 어때?"}]})
```

`create_agent`가 만드는 것은 LangGraph의 그래프입니다. 모델이 도구를 부르고, 결과를 보고 다시 생각하는 반복이 미리 만들어져 있습니다.

## 무엇으로 시작할까

1. 모델을 한두 번 부르면 끝나는 일이라면 둘 다 필요 없습니다. 모델 회사의 라이브러리로 충분합니다.
2. 도구를 쓰는 보통의 에이전트라면 LangChain의 `create_agent`로 시작합니다.
3. 흐름을 직접 정해야 하면 LangGraph로 내려갑니다. 정해진 단계와 자유로운 단계를 섞거나, 여러 에이전트가 상태를 나누어 쓰는 경우입니다.
