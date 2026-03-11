from flask import Flask, render_template, request, jsonify
import pandas as pd
import re
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity
import pickle
import os

app = Flask(__name__)

print("Loading and preparing data...")
df2 = pd.read_csv(r"D:\Outlook\movies.csv")
df = df2.loc[:20000]
df['title'] = df['title'].apply(lambda x: re.sub(r"\s*\(\d{4}\)", "", x).strip())
df['genres'] = df['genres'].fillna(' ')

print("Creating TF-IDF matrix...")
tfidf = TfidfVectorizer(stop_words='english')
matrix_genres = tfidf.fit_transform(df['genres'])

print("Creating similarity matrix...")
genre_similarity = cosine_similarity(matrix_genres, matrix_genres)

indices = pd.Series(df.index, index=df['title'].str.lower())

def genre_based_recommendations(title, top_n=5):
    try:
        title_lower = title.lower()
        if title_lower not in indices:
            return []
        
        idx = indices[title_lower]
        sim_scores = list(enumerate(genre_similarity[idx]))
        sim_scores = sorted(sim_scores, key=lambda x: x[1], reverse=True)
        sim_scores = sim_scores[1:top_n+1]
        
        movie_indices = [i[0] for i in sim_scores]
        scores = [i[1] for i in sim_scores]
        
        recommendations = []
        for i, movie_idx in enumerate(movie_indices):
            movie_title = df['title'].iloc[movie_idx]
            movie_genres = df['genres'].iloc[movie_idx]
            similarity_score = scores[i]
            recommendations.append({
                'title': movie_title,
                'genres': movie_genres,
                'similarity': round(similarity_score, 3)
            })
        
        return recommendations
    except Exception as e:
        print(f"Error in recommendations: {e}")
        return []

@app.route('/')
def index():
    return render_template('index.html')

@app.route('/search')
def search_movies():
    query = request.args.get('q', '').lower()
    if len(query) < 2:
        return jsonify([])
    
    matches = df[df['title'].str.lower().str.contains(query, na=False)]
    matches = matches.head(10)
    
    results = []
    for _, movie in matches.iterrows():
        results.append({
            'title': movie['title'],
            'genres': movie['genres']
        })
    
    return jsonify(results)

@app.route('/recommend')
def recommend():
    title = request.args.get('title', '')
    top_n = int(request.args.get('n', 5))
    
    if not title:
        return jsonify({'error': 'Title is required'})
    
    recommendations = genre_based_recommendations(title, top_n)
    
    return jsonify({
        'query': title,
        'recommendations': recommendations
    })

@app.route('/movie_list')
def movie_list():
    movies = df['title'].tolist()[:1000]  
    return jsonify(movies)

if __name__ == '__main__':
    print("Starting Flask application...")
    print(f"Loaded {len(df)} movies")
    app.run(debug=True, port=5000)
