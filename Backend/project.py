import pandas as pd
import re
df2=pd.read_csv(r"D:\Outlook\movies.csv")
df=df2.loc[:20000]
df['title'] = df['title'].apply(lambda x: re.sub(r"\s*\(\d{4}\)", "", x).strip())
from sklearn.feature_extraction.text import TfidfVectorizer

df['genres'] = df['genres'].fillna(' ')

tfidf = TfidfVectorizer(stop_words='english')
matrix_generes = tfidf.fit_transform(df['genres'])

print("TF-IDF matrix shape:", matrix_generes)
from sklearn.metrics.pairwise import cosine_similarity

genre_similarity = cosine_similarity(matrix_generes, matrix_generes)
print("Genre similarity matrix shape:", genre_similarity.shape)
def genre_based_recommendations(title, df, genre_similarity, top_n=5):
 
    indices = pd.Series(df.index, index=df['title'].str.lower())
    idx = indices[title.lower()]

    sim_scores = list(enumerate(genre_similarity[idx]))
  
    sim_scores = sorted(sim_scores, key=lambda x: x[1], reverse=True)
    
    sim_scores = sim_scores[1:top_n+1]
    
    movie_indices = [i[0] for i in sim_scores]
    scores = [i[1] for i in sim_scores]
    
    return df['title'].iloc[movie_indices].tolist()
recommendations = genre_based_recommendations("Toy story", df, genre_similarity)
print(recommendations)