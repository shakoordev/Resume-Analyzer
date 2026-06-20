import faiss
import numpy as np

# Dimension depends on the sentence transformer
d = 384 
index = faiss.IndexFlatL2(d)

def add_to_index(embedding):
    index.add(np.array([embedding]))

def search_index(embedding, k=5):
    D, I = index.search(np.array([embedding]), k)
    return D, I
