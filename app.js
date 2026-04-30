const API_URL = "http://localhost:8000/api";

/**
 * 1. Manual Text Analysis
 * User jab textarea mein text likh kar 'Analyze Text' click karega.
 */
async function analyzeManualText() {
    const textInput = document.getElementById('job-text');
    const resultsContent = document.getElementById('results-content');
    
    if (!textInput.value.trim()) {
        alert("Pehle text toh likhiye!");
        return;
    }

    try {
        const response = await fetch(`${API_URL}/analyze`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ text: textInput.value })
        });

        if (!response.ok) throw new Error("Backend not responding");

        const data = await response.json();
        
        // Single result ko array mein wrap karke bhejna hai
        renderResults([{ 
            text: textInput.value.substring(0, 150) + "...", 
            score: data.score, 
            suggestions: data.suggestions 
        }]);

    } catch (error) {
        console.error("Error:", error);
        alert("Backend (main.py) check karein, shayad chal nahi raha!");
    }
}

/**
 * 2. CSV Bulk Audit
 * User jab file select karke 'Upload & Audit' click karega.
 */
async function handleUpload() {
    const fileInput = document.getElementById('file-upload');
    
    if (!fileInput.files[0]) {
        alert("Please select a CSV file first!");
        return;
    }

    const formData = new FormData();
    formData.append('file', fileInput.files[0]);

    try {
        const response = await fetch(`${API_URL}/upload-dataset`, {
            method: 'POST',
            body: formData
        });

        if (!response.ok) throw new Error("Upload failed");

        const data = await response.json();
        renderResults(data);

    } catch (error) {
        console.error("Upload failed:", error);
        alert("Server connection failed. Check your terminal for errors.");
    }
}

/**
 * 3. Render Results with Logic Labels
 * Results ko UI mein sundar tarike se display karne ke liye.
 */
function renderResults(data) {
    const container = document.getElementById('context-analysis');
    const resultsSection = document.getElementById('results-content');
    resultsSection.classList.remove('hidden');
    
    container.innerHTML = data.map(item => {
        const score = Math.round(item.score);
        let label, color, bgColor, categoryIcon;

        // Enhanced Label & Category Logic
        if (score >= 90) {
            label = "⭐ Highly Inclusive";
            color = "#10b981"; 
            bgColor = "rgba(16, 185, 129, 0.1)";
            categoryIcon = "✅ Neutral";
        } else if (score >= 70) {
            label = "⚠️ Needs Improvement";
            color = "#f59e0b"; 
            bgColor = "rgba(245, 158, 11, 0.1)";
            categoryIcon = "🔍 Potential Bias Detected";
        } else {
            label = "🚨 High Bias Risk";
            color = "#ef4444"; 
            bgColor = "rgba(239, 68, 68, 0.1)";
            categoryIcon = "🚫 Non-Inclusive Content";
        }

        const suggestionsHTML = item.suggestions.length > 0 
            ? item.suggestions.map(s => `
                <span class="badge" style="border: 1px solid ${color}; color: ${color}; background: white; padding: 2px 8px; border-radius: 4px; font-size: 11px; margin-left: 5px;">
                    Replace with: ${s}
                </span>`).join('')
            : '<span style="color: #94a3b8; font-size: 12px;">No Bias Found</span>';

        return `
            <div style="border-left: 5px solid ${color}; background: ${bgColor}; padding: 20px; margin-bottom: 15px; border-radius: 8px; border: 1px solid ${color}33;">
                <div style="display: flex; justify-content: space-between; margin-bottom: 10px;">
                    <span style="font-size: 11px; text-transform: uppercase; letter-spacing: 1px; color: ${color}; font-weight: bold;">
                        ${categoryIcon}
                    </span>
                    <span style="font-size: 11px; color: #94a3b8;">Ref ID: EQUI-${Math.floor(Math.random()*1000)}</span>
                </div>

                <p style="color: #e2e8f0; font-size: 14px; margin-bottom: 15px; line-height: 1.6;">
                    <em>"${item.text}"</em>
                </p>
                
                <div style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 10px; border-top: 1px solid ${color}22; pt: 10px;">
                    <div>
                        <strong style="color: ${color}; font-size: 1.2em;">${score}%</strong>
                        <span style="margin-left: 8px; color: ${color}; font-weight: bold; font-size: 0.85em;">${label}</span>
                    </div>
                    
                    <div style="display: flex; align-items: center; gap: 5px;">
                        ${suggestionsHTML}
                    </div>
                </div>
            </div>
        `;
    }).join('');

    resultsSection.scrollIntoView({ behavior: 'smooth' });
}