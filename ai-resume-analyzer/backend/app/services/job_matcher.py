import os
import json

ROOT_DIR = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
DATA_DIR = os.path.join(ROOT_DIR, "data")
INDEX_FILE = os.path.join(DATA_DIR, "jobs.index")
METADATA_FILE = os.path.join(DATA_DIR, "jobs_metadata.json")

class JobMatcher:
    def __init__(self):
        self.model = None
        self.index = None
        self.metadata = {}
        
    def load(self):
        """Loads FAISS index, metadata, and embedding model into memory."""
        if not os.path.exists(INDEX_FILE) or not os.path.exists(METADATA_FILE):
            print("Job index not found. Background search disabled.")
            return

        import faiss
        from sentence_transformers import SentenceTransformer

        print("Initializing Advanced Job Matcher Service...")
        self.model = SentenceTransformer('all-MiniLM-L6-v2')
        self.index = faiss.read_index(INDEX_FILE)
        
        with open(METADATA_FILE, 'r', encoding='utf-8') as f:
            self.metadata = json.load(f)
            
        print(f"Instantiated Job Matcher mapping {self.index.ntotal} internal jobs.")

    def match_resume(self, resume_text: str, top_k: int = 2) -> list:
        """Embeds contextual resume payload and returns mathematical job matches."""
        import faiss

        if not self.index or not self.model:
            return []

        query_vector = self.model.encode([resume_text], convert_to_numpy=True)
        faiss.normalize_L2(query_vector)

        distances, indices = self.index.search(query_vector, top_k)
        
        results = []
        for dist, idx in zip(distances[0], indices[0]):
            if idx != -1:
                job_data = self.metadata.get(str(idx), {}).copy()
                job_data['match_score'] = round(float(dist) * 100, 2)
                results.append(job_data)
                
        return results

    def match_skills(self, skills: list[str], top_k: int = 5) -> list:
        """
        Takes an isolated array of candidate skills, converts them into a dense embedding context, 
        queries the FAISS vector index, and returns the top_k functionally equivalent jobs alongside similarity scores.
        """
        import faiss

        if not self.index or not self.model:
            return []

        # Contextualize the array into a structured phrase mathematically aligned with the index setup
        skills_context = f"Core Skills: {', '.join(skills)}"

        query_vector = self.model.encode([skills_context], convert_to_numpy=True)
        faiss.normalize_L2(query_vector)

        distances, indices = self.index.search(query_vector, top_k)
        
        results = []
        for dist, idx in zip(distances[0], indices[0]):
            if idx != -1:
                job_data = self.metadata.get(str(idx), {}).copy()
                # Store the mathematical angular closeness as a similarity percentage
                job_data['similarity_score'] = round(float(dist) * 100, 2)
                job_data['match_score'] = job_data['similarity_score']
                results.append(job_data)
                
        return results
matcher = JobMatcher()
