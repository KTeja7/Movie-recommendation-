// Movie Recommendation System JavaScript

class MovieRecommendationApp {
    constructor() {
        this.initializeElements();
        this.attachEventListeners();
        this.debounceTimer = null;
    }

    initializeElements() {
        this.movieInput = document.getElementById('movieInput');
        this.searchBtn = document.getElementById('searchBtn');
        this.autocompleteDropdown = document.getElementById('autocompleteDropdown');
        this.recommendationCount = document.getElementById('recommendationCount');
        this.loadingIndicator = document.getElementById('loadingIndicator');
        this.resultsSection = document.getElementById('resultsSection');
        this.recommendationsGrid = document.getElementById('recommendationsGrid');
        this.queryTitle = document.getElementById('queryTitle');
        this.errorMessage = document.getElementById('errorMessage');
        this.errorText = document.getElementById('errorText');
    }

    attachEventListeners() {
        // Search button click
        this.searchBtn.addEventListener('click', () => this.searchMovie());
        
        // Enter key in input
        this.movieInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                this.searchMovie();
            }
        });

        // Input for autocomplete
        this.movieInput.addEventListener('input', () => {
            clearTimeout(this.debounceTimer);
            this.debounceTimer = setTimeout(() => this.handleAutocomplete(), 300);
        });

        // Click outside to close autocomplete
        document.addEventListener('click', (e) => {
            if (!this.movieInput.contains(e.target) && !this.autocompleteDropdown.contains(e.target)) {
                this.hideAutocomplete();
            }
        });

        // Escape key to close autocomplete
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                this.hideAutocomplete();
            }
        });
    }

    async handleAutocomplete() {
        const query = this.movieInput.value.trim();
        
        if (query.length < 2) {
            this.hideAutocomplete();
            return;
        }

        try {
            const response = await fetch(`/search?q=${encodeURIComponent(query)}`);
            const movies = await response.json();
            
            this.showAutocomplete(movies);
        } catch (error) {
            console.error('Autocomplete error:', error);
            this.hideAutocomplete();
        }
    }

    showAutocomplete(movies) {
        if (movies.length === 0) {
            this.hideAutocomplete();
            return;
        }

        const html = movies.map(movie => `
            <div class="autocomplete-item" data-title="${this.escapeHtml(movie.title)}">
                <div class="movie-title">${this.escapeHtml(movie.title)}</div>
                <div class="movie-genres">${this.escapeHtml(movie.genres || '')}</div>
            </div>
        `).join('');

        this.autocompleteDropdown.innerHTML = html;
        this.autocompleteDropdown.style.display = 'block';

        // Add click handlers to autocomplete items
        this.autocompleteDropdown.querySelectorAll('.autocomplete-item').forEach(item => {
            item.addEventListener('click', () => {
                this.movieInput.value = item.dataset.title;
                this.hideAutocomplete();
                this.searchMovie();
            });
        });
    }

    hideAutocomplete() {
        this.autocompleteDropdown.style.display = 'none';
        this.autocompleteDropdown.innerHTML = '';
    }

    async searchMovie() {
        const title = this.movieInput.value.trim();
        
        if (!title) {
            this.showError('Please enter a movie title');
            return;
        }

        this.hideError();
        this.hideResults();
        this.showLoading();

        try {
            const count = this.recommendationCount.value;
            const response = await fetch(`/recommend?title=${encodeURIComponent(title)}&n=${count}`);
            const data = await response.json();

            if (data.error) {
                this.showError(data.error);
                return;
            }

            this.showResults(data);
        } catch (error) {
            console.error('Search error:', error);
            this.showError('An error occurred while searching. Please try again.');
        } finally {
            this.hideLoading();
        }
    }

    showResults(data) {
        this.queryTitle.textContent = data.query;
        
        if (data.recommendations.length === 0) {
            this.showError('No recommendations found. Try a different movie title.');
            return;
        }

        const html = data.recommendations.map((movie, index) => `
            <div class="col-md-6 col-lg-4">
                <div class="movie-card position-relative">
                    <div class="similarity-badge">
                        <span class="similarity-score">${movie.similarity}</span>
                    </div>
                    <div class="d-flex align-items-start">
                        <span class="rank-number">${index + 1}</span>
                        <div class="flex-grow-1">
                            <h5 class="movie-title">${this.escapeHtml(movie.title)}</h5>
                            <p class="movie-genres">
                                <i class="fas fa-tags me-1"></i>
                                ${this.escapeHtml(movie.genres || 'No genres listed')}
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        `).join('');

        this.recommendationsGrid.innerHTML = html;
        this.resultsSection.style.display = 'block';
        
        // Scroll to results
        setTimeout(() => {
            this.resultsSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }, 100);
    }

    hideResults() {
        this.resultsSection.style.display = 'none';
    }

    showLoading() {
        this.loadingIndicator.style.display = 'block';
    }

    hideLoading() {
        this.loadingIndicator.style.display = 'none';
    }

    showError(message) {
        this.errorText.textContent = message;
        this.errorMessage.style.display = 'block';
        this.errorMessage.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }

    hideError() {
        this.errorMessage.style.display = 'none';
    }

    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }
}

// Initialize the app when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    new MovieRecommendationApp();
});

// Add some sample searches for demonstration
document.addEventListener('DOMContentLoaded', () => {
    const sampleMovies = [
        'Toy Story', 'The Matrix', 'Forrest Gump', 'Pulp Fiction', 
        'The Shawshank Redemption', 'The Godfather', 'Star Wars'
    ];
    
    // You can uncomment this to show sample movies on load
    // console.log('Sample movies to try:', sampleMovies.join(', '));
});
