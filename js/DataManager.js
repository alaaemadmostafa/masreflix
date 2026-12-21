const DataManager = {
    API_BASE: 'php/',

    PATTERNS: {
        name: /^[\p{L}][\p{L} .'-]{1,49}$/u,
        email: /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/,
        message: /^[\s\S]{10,500}$/,
        id: /^[0-9]{1,6}$/
    },

    async getMovies(params = {}) {
        const query = new URLSearchParams();
        if (params.search && params.search.trim() !== '') {
            query.append('search', params.search.trim());
        }
        if (params.genre) {
            query.append('genre', Array.isArray(params.genre) ? params.genre.join(',') : params.genre);
        }
        if (params.section) {
            query.append('section', params.section);
        }
        const qs = query.toString();
        const url = `${this.API_BASE}movies.php${qs ? '?' + qs : ''}`;
        const res = await fetch(url);
        return await res.json();
    },

    async getMovieById(id) {
        const res = await fetch(`${this.API_BASE}movies.php?id=${encodeURIComponent(id)}`);
        return await res.json();
    },

    async getWatchlist() {
        const res = await fetch(`${this.API_BASE}watchlist.php`, {
            credentials: 'same-origin'
        });
        return await res.json();
    },

    async addToWatchlist(movieId) {
        const res = await fetch(`${this.API_BASE}watchlist.php`, {
            method: 'POST',
            credentials: 'same-origin',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ action: 'add', movie_id: Number(movieId) })
        });
        return await res.json();
    },

    async removeFromWatchlist(movieId) {
        const res = await fetch(`${this.API_BASE}watchlist.php`, {
            method: 'POST',
            credentials: 'same-origin',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ action: 'remove', movie_id: Number(movieId) })
        });
        return await res.json();
    },

    validateContact(input) {
        const errors = {};
        const name = (input.name || '').trim();
        const email = (input.email || '').trim();
        const message = (input.message || '').trim();

        if (!name) {
            errors.name = 'Please enter your name.';
        } else if (!this.PATTERNS.name.test(name)) {
            errors.name = "Name must be 2 to 50 letters (spaces, . ' - allowed).";
        }

        if (!email) {
            errors.email = 'Please enter your email.';
        } else if (!this.PATTERNS.email.test(email)) {
            errors.email = 'Please enter a valid email, like name@example.com.';
        }

        if (!message) {
            errors.message = 'Please write a message.';
        } else if (!this.PATTERNS.message.test(message)) {
            errors.message = 'Message must be between 10 and 500 characters.';
        }

        return errors;
    },

    async sendMessage(name, email, message) {
        const localErrors = this.validateContact({ name, email, message });
        if (Object.keys(localErrors).length > 0) {
            return { success: false, data: null, errors: localErrors };
        }
        const res = await fetch(`${this.API_BASE}contact.php`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ name, email, message })
        });
        return await res.json();
    }
};