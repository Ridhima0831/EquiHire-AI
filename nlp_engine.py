import re
import pandas as pd
import io

BIASED_DATA = {
    "gender_biased": {"ninja": "Expert", "rockstar": "Specialist", "aggressive": "Determined", "dominate": "Excel"},
    "age_biased": {"young": "Dynamic", "recent graduate": "Entry-level", "digital native": "Tech-savvy", "energetic": "Motivated"},
    "racial_biased": {"native english speaker": "Excellent communication skills", "culture fit": "Culture add"}
}

def analyze_text(text: str):
    if not isinstance(text, str) or len(text.strip()) < 5:
        return {"score": 98.0, "suggestions": []}
    
    results = {"score": 100.0, "suggestions": []}
    text_lower = text.lower()
    found = False
    
    for category, word_map in BIASED_DATA.items():
        for word, replacement in word_map.items():
            if word in text_lower:
                found = True
                if replacement not in results["suggestions"]:
                    results["suggestions"].append(replacement)
                results["score"] -= 20
                
    if not found: results["score"] = 98.0
    results["score"] = max(15.0, results["score"])
    return results

def process_uploaded_csv(file_contents):
    try:
        try:
            df = pd.read_csv(io.BytesIO(file_contents), encoding='utf-8')
        except:
            df = pd.read_csv(io.BytesIO(file_contents), encoding='latin-1')
        
        target_col = df.columns[0]
        for col in df.columns:
            if any(k in col.lower() for k in ['desc', 'text', 'job']):
                target_col = col
                break
        
        sample_rows = df[target_col].dropna().head(10).astype(str).tolist()
        report = []
        for raw_text in sample_rows:
            clean_text = "".join(i for i in raw_text if ord(i) < 128)
            res = analyze_text(clean_text)
            report.append({
                "text": clean_text[:100] + "...",
                "score": res['score'],
                "suggestions": res['suggestions']
            })
        return report
    except:
        return [{"text": "File error", "score": 0, "suggestions": []}]