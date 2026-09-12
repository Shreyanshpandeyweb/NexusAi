import os
from openai import OpenAI
from pinecone import Pinecone
from flask import Blueprint, request, jsonify, current_app

# Initialize OpenAI Client
openai_client = OpenAI(api_key=os.environ.get("OPENAI_API_KEY"))

# Initialize Pinecone Client
pc = Pinecone(api_key=os.environ.get("PINECONE_API_KEY"))
INDEX_NAME = "nexusai"

def ensure_pinecone_index():
    from pinecone import ServerlessSpec
    if INDEX_NAME not in pc.list_indexes().names():
        pc.create_index(
            name=INDEX_NAME,
            dimension=1536, # OpenAI text-embedding-3-small dimension
            metric="cosine",
            spec=ServerlessSpec(
                cloud="aws",
                region="us-east-1"
            )
        )
    return pc.Index(INDEX_NAME)


def get_embedding(text):
    response = openai_client.embeddings.create(
        input=text,
        model="text-embedding-3-small"
    )
    return response.data[0].embedding


def query_openai(prompt, model="gpt-4o-mini"):
    """
    Send a query to OpenAI.
    """
    try:
        response = openai_client.chat.completions.create(
            model=model,
            messages=[
                {"role": "system", "content": "You are a helpful Retrieval-Augmented Generation assistant."},
                {"role": "user", "content": prompt}
            ],
            temperature=0.3
        )
        return response.choices[0].message.content
    except Exception as e:
        print(f"❌ OpenAI request failed: {e}")
        return "Error communicating with OpenAI."


def query_kb(kb_name, query, top_k=10):
    """
    1. Retrieve top relevant chunks using Pinecone vector similarity.
    2. Build context prompt.
    3. Ask LLM (OpenAI) and return answer.
    """
    index = ensure_pinecone_index()
    query_vector = get_embedding(query)

    results = index.query(
        namespace=kb_name,
        vector=query_vector,
        top_k=top_k,
        include_metadata=True
    )

    matches = results.get("matches", [])

    if not matches:
        return {
            "query": query,
            "matches": [],
            "context_used": [],
            "answer": "I'm sorry, but I don’t have any relevant information in the knowledge base to answer that.",
        }

    # Extract text from matches
    docs = [match["metadata"]["text"] for match in matches]
    context = "\n\n".join(docs)

    prompt = f"""
    You are a Retrieval-Augmented Generation (RAG) assistant.
    Use the provided context to accurately answer the question.
    If the context lacks the answer, politely say so.

    Context:
    {context}

    Question:
    {query}

    Answer:
    """

    answer = query_openai(prompt).strip()

    # Prepare matches for citation display
    formatted_matches = []
    for m in matches:
        formatted_matches.append(
            {"page_content": m["metadata"]["text"], "metadata": m["metadata"], "similarity": m["score"]}
        )

    return {
        "query": query,
        "answer": answer,
        "matches": formatted_matches,
        "context_used": formatted_matches,
    }


rag_bp = Blueprint("rag_bp", __name__)

@rag_bp.route("/query", methods=["POST"])
def query():
    data = request.get_json() or {}
    kb_name = data.get("kb_name")
    query_text = data.get("query")
    top_k = int(data.get("top_k", 10))

    if not kb_name or not query_text:
        return jsonify({"error": "kb_name and query required"}), 400

    try:
        results = query_kb(kb_name, query_text, top_k=top_k)

        citations = []
        for m in results.get("matches", []):
            meta = m.get("metadata", {})
            src = meta.get("source") or meta.get("file_name") or "Unknown source"
            citations.append(src)

        return (
            jsonify({
                "answer": results.get("answer", "No answer generated"),
                "matches": results.get("matches", []),
                "citations": citations,
            }),
            200,
        )

    except Exception as e:
        current_app.logger.exception("Error in /query")
        return jsonify({"error": str(e)}), 500
