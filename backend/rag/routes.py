from flask import Blueprint, request, jsonify, current_app
from rag.pdf_utils import extract_text_from_pdf_bytes
from rag.rag_service import query_kb, ensure_pinecone_index, get_embedding
import os
from langchain.text_splitter import RecursiveCharacterTextSplitter

rag_bp = Blueprint("rag_bp", __name__)

@rag_bp.route("/create_kb", methods=["POST"])
def create_kb():
    try:
        kb_name = request.form.get("kb_name")
        files = request.files.getlist("file")
        if not kb_name or not files:
            return jsonify({"error": "kb_name and file(s) are required"}), 400

        index = ensure_pinecone_index()
        splitter = RecursiveCharacterTextSplitter(chunk_size=800, chunk_overlap=100)
        total_chunks = 0

        for file in files:
            pdf_bytes = file.read()
            text = extract_text_from_pdf_bytes(pdf_bytes)
            chunks = splitter.split_text(text)
            
            if len(chunks) > 0:
                # Prepare vectors for Pinecone
                vectors = []
                for i, chunk in enumerate(chunks):
                    embedding = get_embedding(chunk)
                    vectors.append({
                        "id": f"{file.filename}_{i}",
                        "values": embedding,
                        "metadata": {"source": file.filename, "chunk": i, "text": chunk}
                    })
                
                # Upsert to Pinecone namespace
                index.upsert(vectors=vectors, namespace=kb_name)
                total_chunks += len(chunks)
                print(f"✅ Stored {len(chunks)} chunks from {file.filename}")

        return jsonify({
            "message": f"KB '{kb_name}' updated successfully",
            "files_uploaded": [f.filename for f in files],
            "total_chunks": total_chunks,
        }), 200

    except Exception as e:
        current_app.logger.exception("create_kb error")
        return jsonify({"error": str(e)}), 500


@rag_bp.route("/delete_kb", methods=["POST"])
def delete_kb():
    try:
        data = request.get_json()
        kb_name = data.get("kb_name")
        if not kb_name:
            return jsonify({"error": "kb_name is required"}), 400

        index = ensure_pinecone_index()
        index.delete(delete_all=True, namespace=kb_name)
        
        return jsonify({"message": f"KB '{kb_name}' deleted successfully"}), 200

    except Exception as e:
        current_app.logger.exception("delete_kb error")
        return jsonify({"error": str(e)}), 500


@rag_bp.route("/add_to_kb", methods=["POST"])
def add_to_kb():
    # Similar to create_kb in Pinecone (upsert)
    return create_kb()


@rag_bp.route("/list_kbs", methods=["GET"])
def list_kbs():
    try:
        index = ensure_pinecone_index()
        stats = index.describe_index_stats()
        names = list(stats.get("namespaces", {}).keys())
        return jsonify({"kbs": names}), 200
    except Exception as e:
        return jsonify({"error": str(e)}), 500


@rag_bp.route("/query", methods=["POST"])
def query():
    data = request.get_json() or {}
    kb_name = data.get("kb_name")
    query_text = data.get("query")
    top_k = int(data.get("top_k", 4))
    if not kb_name or not query_text:
        return jsonify({"error": "kb_name and query required"}), 400
    try:
        results = query_kb(kb_name, query_text, top_k=top_k)
        return jsonify(results), 200
    except Exception as e:
        return jsonify({"error": str(e)}), 500
