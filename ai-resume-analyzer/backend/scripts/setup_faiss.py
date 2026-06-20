import json
import os
import faiss
import numpy as np
from sentence_transformers import SentenceTransformer

# Ensure paths relative to script location
ROOT_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DATA_DIR = os.path.join(ROOT_DIR, "data")
JOBS_FILE = os.path.join(DATA_DIR, "jobs.json")
INDEX_FILE = os.path.join(DATA_DIR, "jobs.index")
METADATA_FILE = os.path.join(DATA_DIR, "jobs_metadata.json")

def setup_faiss():
    print("Loading Sentence Transformer Model (all-MiniLM-L6-v2) - this takes a few seconds...")
    # Uses symmetric dense vectors for document search
    model = SentenceTransformer('all-MiniLM-L6-v2')

    print(f"Reading jobs from {JOBS_FILE}...")
    with open(JOBS_FILE, 'r', encoding='utf-8') as f:
        jobs = json.load(f)

    corpus = []
    metadata = {}
    
    for idx, job in enumerate(jobs):
        # Merge job text for vector embedding
        combined_text = f"{job['title']}. {job['description']} Core Skills: {', '.join(job['skills'])}"
        corpus.append(combined_text)
        metadata[str(idx)] = job  # FAISS strictly maps by integer ID, we save the object back to this ID

    print(f"Encoding {len(corpus)} jobs into dense embeddings...")
    embeddings = model.encode(corpus, convert_to_numpy=True)
    
    # Normalize algorithms using Inner Product equates to purely Angular/Cosine Similarity 
    faiss.normalize_L2(embeddings)

    dimension = embeddings.shape[1]
    index = faiss.IndexFlatIP(dimension)
    
    print("Adding vectors directly into FAISS database...")
    index.add(embeddings)
    
    print(f"Saving compiled FAISS index cleanly to {INDEX_FILE}...")
    faiss.write_index(index, INDEX_FILE)
    
    print(f"Saving metadata resolution dictionary to {METADATA_FILE}...")
    with open(METADATA_FILE, 'w', encoding='utf-8') as f:
        json.dump(metadata, f, indent=2)

    print("Setup completed successfully!")

if __name__ == "__main__":
    setup_faiss()
