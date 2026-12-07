const moviesBody = document.getElementById('movies-body');
const moviesStatus = document.getElementById('movies-status');
const refreshInterval = 5 * 60 * 1000;
const columns = ['title', 'mood', 'year', 'duration'];
let loadingMovies = false;

async function loadMovies() {
    if (loadingMovies) return;
    loadingMovies = true;

    try {
        const response = await fetch('http://127.0.0.1:8001/movies', { cache: 'no-store' });
        if (!response.ok) throw new Error('HTTP ' + response.status);
        const { data } = await response.json();

        if (!Array.isArray(data) || !data.every(movie =>
            movie && columns.every(key => typeof movie[key] === 'string'))) {
            throw new Error('неверный формат данных');
        }

        const rows = document.createDocumentFragment();
        for (const movie of data) {
            const row = document.createElement('tr');
            for (const key of columns) {
                const cell = document.createElement('td');
                cell.textContent = movie[key];
                if (key === 'year') cell.className = 'comparison__cell--center';
                row.append(cell);
            }
            rows.append(row);
        }
        moviesBody.textContent = '';
        moviesBody.append(rows);
        moviesStatus.classList.remove('movies-status--error');
        const time = new Date().toLocaleTimeString('ru-RU');
        moviesStatus.textContent = data.length ? 'Список обновлён в ' + time + '.' : 'Список фильмов пуст.';
    } catch (error) {
        moviesStatus.classList.add('movies-status--error');
        moviesStatus.textContent = 'Не удалось обновить список (' + error.message + '). Повторим через 5 минут.';
    } finally {
        loadingMovies = false;
    }
}

loadMovies();
setInterval(loadMovies, refreshInterval);
