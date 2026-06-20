from sentence_transformers import SentenceTransformer

# Load smaller model for fast embedding
encoder = SentenceTransformer('all-MiniLM-L6-v2')

def get_embedding(text: str):
    return encoder.encode(text)
