import fitz  # PyMuPDF
from io import BytesIO
import docx

def extract_text(file_bytes: bytes, filename: str) -> str:
    """Extracts and returns clean text from resumes in memory bytes."""
    original_ext = filename.lower().split('.')[-1]
    
    if original_ext in ['pdf']:
        # PyMuPDF can securely process from an in-memory stream
        doc = fitz.open(stream=file_bytes, filetype="pdf")
        text = ""
        for page in doc:
            extracted = page.get_text("text")
            if extracted:
                text += extracted + "\n"
        doc.close()
        return text.strip()
        
    elif original_ext in ['docx', 'doc']:
        doc = docx.Document(BytesIO(file_bytes))
        text = "\n".join([paragraph.text.strip() for paragraph in doc.paragraphs if paragraph.text.strip()])
        return text.strip()
        
    else:
        raise ValueError(f"Unsupported file format: {original_ext}")
