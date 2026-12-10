// ===========================================================
// ЛАБОРАТОРНАЯ №10: Административная панель
// ===========================================================
const ADMIN_EMAIL = 'anna@mail.ru'; // Твой email (можешь поменять на свой)

// Сразу вешаем обработчик на кнопку "Войти", чтобы она открывала окно
document.addEventListener('DOMContentLoaded', function() {
    const loginBtn = document.getElementById('login-btn');
    const authModal = document.getElementById('auth-modal');
    const modalClose = document.getElementById('modal-close');
    
    if (loginBtn) loginBtn.addEventListener('click', () => authModal.classList.add('active'));
    if (modalClose) modalClose.addEventListener('click', () => authModal.classList.remove('active'));

    // Ждем, пока Firebase загрузится
    function waitForFirebase() {
        if (window.firebaseReady && window.auth) {
            initAdminPanel();
        } else {
            setTimeout(waitForFirebase, 100);
        }
    }
    waitForFirebase();
});

async function initAdminPanel() {
    const { onAuthStateChanged } = await import('https://www.gstatic.com/firebasejs/11.6.0/firebase-auth.js');
    
    // --- Кнопки "Выйти" ---
    document.getElementById('logout-btn')?.addEventListener('click', async () => {
        const { signOut } = await import('https://www.gstatic.com/firebasejs/11.6.0/firebase-auth.js');
        await signOut(window.auth);
    });

    // --- Вкладки (Вход/Регистрация) ---
    document.querySelectorAll('.auth-tab').forEach(tab => {
        tab.addEventListener('click', () => {
            document.querySelectorAll('.auth-tab').forEach(t => t.classList.remove('active'));
            document.querySelectorAll('.auth-form').forEach(f => f.classList.remove('active'));
            tab.classList.add('active');
            document.getElementById(tab.getAttribute('data-tab') + '-form').classList.add('active');
        });
    });

    // --- Форма Входа ---
    document.getElementById('login-form')?.addEventListener('submit', async (e) => {
        e.preventDefault();
        try {
            const { signInWithEmailAndPassword } = await import('https://www.gstatic.com/firebasejs/11.6.0/firebase-auth.js');
            await signInWithEmailAndPassword(window.auth, document.getElementById('login-email').value, document.getElementById('login-password').value);
            alert('Вход выполнен!');
            document.getElementById('auth-modal').classList.remove('active');
        } catch (error) { alert('Ошибка: ' + error.message); }
    });

    // --- Форма Регистрации ---
    document.getElementById('register-form')?.addEventListener('submit', async (e) => {
        e.preventDefault();
        try {
            const { createUserWithEmailAndPassword, updateProfile } = await import('https://www.gstatic.com/firebasejs/11.6.0/firebase-auth.js');
            const userCred = await createUserWithEmailAndPassword(window.auth, document.getElementById('register-email').value, document.getElementById('register-password').value);
            await updateProfile(userCred.user, { displayName: document.getElementById('register-name').value });
            alert('Регистрация успешна!');
            document.getElementById('auth-modal').classList.remove('active');
        } catch (error) { alert('Ошибка: ' + error.message); }
    });

    // --- ПРОВЕРКА ДОСТУПА ---
    onAuthStateChanged(window.auth, (user) => {
        const userMenu = document.getElementById('user-menu');
        const adminContent = document.getElementById('admin-content');
        const accessDenied = document.getElementById('access-denied');

        adminContent.style.display = 'none';
        accessDenied.style.display = 'none';

        if (user) {
            document.getElementById('login-btn').style.display = 'none';
            userMenu.style.display = 'flex';
            document.getElementById('user-display-name').textContent = user.displayName || user.email.split('@')[0];
            document.getElementById('admin-email').textContent = user.email;

            if (user.email === ADMIN_EMAIL) {
                adminContent.style.display = 'block';
                loadStats();
                loadAdminGames();
                loadAdminSchedule(); // <--- Добавлено
                loadAdminTeam();     // <--- Добавлено
            } else {
                accessDenied.style.display = 'block';
            }
        } else {
            document.getElementById('login-btn').style.display = 'block';
            userMenu.style.display = 'none';
            accessDenied.style.display = 'block';
        }
    });

    // --- ФОРМА ДОБАВЛЕНИЯ ИГРЫ ---
    const addGameForm = document.getElementById('add-game-form');
    if (addGameForm) {
        addGameForm.addEventListener('submit', async function(event) {
            event.preventDefault();
            try {
                const { collection, addDoc } = await import('https://www.gstatic.com/firebasejs/11.6.0/firebase-firestore.js');
                await addDoc(collection(window.db, 'games'), {
                    title: document.getElementById('title').value.trim(),
                    genre: document.getElementById('genre').value.trim(),
                    rating: parseFloat(document.getElementById('rating').value),
                    imageUrl: document.getElementById('imageUrl').value.trim()
                });
                alert('✅ Игра успешно добавлена!');
                addGameForm.reset();
                loadAdminGames();
                loadStats();
            } catch (error) { alert('❌ Ошибка: ' + error.message); }
        });
    }

    // --- ФОРМА ДОБАВЛЕНИЯ МАТЧА ---
    const addMatchForm = document.getElementById('add-match-form');
    if (addMatchForm) {
        addMatchForm.addEventListener('submit', async function(event) {
            event.preventDefault();
            try {
                const { collection, addDoc } = await import('https://www.gstatic.com/firebasejs/11.6.0/firebase-firestore.js');
                await addDoc(collection(window.db, 'schedule'), {
                    date: document.getElementById('match-date').value.trim(),
                    tournament: document.getElementById('match-tournament').value.trim(),
                    opponent: document.getElementById('match-opponent').value.trim(),
                    time: document.getElementById('match-time').value.trim(),
                    result: document.getElementById('match-result').value.trim()
                });
                alert('✅ Матч добавлен!');
                addMatchForm.reset();
                loadAdminSchedule();
            } catch (error) { alert('❌ Ошибка: ' + error.message); }
        });
    }

    // --- ФОРМА ДОБАВЛЕНИЯ ИГРОКА ---
    const addPlayerForm = document.getElementById('add-player-form');
    if (addPlayerForm) {
        addPlayerForm.addEventListener('submit', async function(event) {
            event.preventDefault();
            try {
                const { collection, addDoc } = await import('https://www.gstatic.com/firebasejs/11.6.0/firebase-firestore.js');
                await addDoc(collection(window.db, 'team'), {
                    nick: document.getElementById('player-nick').value.trim(),
                    name: document.getElementById('player-name').value.trim(),
                    role: document.getElementById('player-role').value.trim(),
                    discipline: document.getElementById('player-discipline').value.trim(),
                    rating: parseFloat(document.getElementById('player-rating').value)
                });
                alert('✅ Игрок добавлен!');
                addPlayerForm.reset();
                loadAdminTeam();
            } catch (error) { alert('❌ Ошибка: ' + error.message); }
        });
    }

    // --- Кнопка Обновить ---
    document.getElementById('refresh-btn')?.addEventListener('click', function() {
        loadAdminGames();
        loadStats();
        loadAdminSchedule();
        loadAdminTeam();
    });

    // --- Экспорт в CSV ---
    document.getElementById('export-csv')?.addEventListener('click', async function() {
        try {
            const { collection, getDocs } = await import('https://www.gstatic.com/firebasejs/11.6.0/firebase-firestore.js');
            const querySnapshot = await getDocs(collection(window.db, 'games'));
            let csv = 'ID,Название,Жанр,Рейтинг,Картинка\n';
            querySnapshot.forEach(function(doc) {
                const game = doc.data();
                csv += `"${doc.id}","${game.title}","${game.genre}","${game.rating}","${game.imageUrl || ''}"\n`;
            });
            const blob = new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8;' });
            const link = document.createElement('a');
            link.href = URL.createObjectURL(blob);
            link.download = 'games_' + new Date().toISOString().slice(0, 10) + '.csv';
            link.click();
        } catch (error) { alert('Ошибка экспорта: ' + error.message); }
    });

    // --- Кнопка Выйти в админке ---
    document.getElementById('admin-logout')?.addEventListener('click', async function() {
        const { signOut } = await import('https://www.gstatic.com/firebasejs/11.6.0/firebase-auth.js');
        await signOut(window.auth);
        window.location.href = 'index.html';
    });
}

// ===========================================================
// ВСПОМОГАТЕЛЬНЫЕ ФУНКЦИИ (ГЛОБАЛЬНЫЕ)
// ===========================================================

// --- СТАТИСТИКА ---
async function loadStats() {
    try {
        const { collection, getDocs } = await import('https://www.gstatic.com/firebasejs/11.6.0/firebase-firestore.js');
        const gamesSnapshot = await getDocs(collection(window.db, 'games'));
        const scoresSnapshot = await getDocs(collection(window.db, 'scores'));
        
        let totalRating = 0;
        gamesSnapshot.forEach((doc) => totalRating += parseFloat(doc.data().rating) || 0);
        
        document.getElementById('stat-games').textContent = gamesSnapshot.size;
        document.getElementById('stat-scores').textContent = scoresSnapshot.size;
        document.getElementById('stat-avg').textContent = gamesSnapshot.size > 0 ? (totalRating / gamesSnapshot.size).toFixed(1) : 0;
    } catch (error) { console.error('Ошибка статистики:', error); }
}

// --- ТАБЛИЦА ИГР ---
async function loadAdminGames() {
    const tbody = document.getElementById('admin-games-body');
    if (!tbody) return;
    tbody.innerHTML = '<tr><td colspan="5" style="text-align: center;">Загрузка...</td></tr>';

    try {
        const { collection, getDocs } = await import('https://www.gstatic.com/firebasejs/11.6.0/firebase-firestore.js');
        const querySnapshot = await getDocs(collection(window.db, 'games'));
        tbody.innerHTML = '';

        if (querySnapshot.size === 0) {
            tbody.innerHTML = '<tr><td colspan="5" style="text-align: center;">Нет игр</td></tr>';
            return;
        }

        querySnapshot.forEach((doc) => {
            const game = doc.data();
            tbody.innerHTML += `
                <tr>
                    <td><code>${doc.id.substring(0, 8)}...</code></td>
                    <td>${game.title}</td>
                    <td>${game.genre}</td>
                    <td>${game.rating}</td>
                    <td>
                        <div class="admin-actions-cell">
                            <button class="mini-btn edit" data-id="${doc.id}">✏️</button>
                            <button class="mini-btn delete" data-id="${doc.id}">🗑️</button>
                        </div>
                    </td>
                </tr>
            `;
        });

        attachAdminHandlers();
    } catch (error) { tbody.innerHTML = `<tr><td colspan="5" style="text-align: center; color: red;">Ошибка: ${error.message}</td></tr>`; }
}

// --- ОБРАБОТЧИКИ КНОПОК В ТАБЛИЦЕ ИГР ---
function attachAdminHandlers() {
    document.querySelectorAll('.mini-btn.delete').forEach(btn => {
        btn.addEventListener('click', async function() {
            if (!confirm('Удалить эту игру?')) return;
            try {
                const { doc, deleteDoc } = await import('https://www.gstatic.com/firebasejs/11.6.0/firebase-firestore.js');
                await deleteDoc(doc(window.db, 'games', btn.getAttribute('data-id')));
                loadAdminGames();
                loadStats();
            } catch (error) { alert('Ошибка: ' + error.message); }
        });
    });

    document.querySelectorAll('.mini-btn.edit').forEach(btn => {
        btn.addEventListener('click', async function() {
            const newTitle = prompt('Новое название:', btn.closest('tr').cells[1].textContent);
            if (newTitle === null) return;
            try {
                const { doc, updateDoc } = await import('https://www.gstatic.com/firebasejs/11.6.0/firebase-firestore.js');
                await updateDoc(doc(window.db, 'games', btn.getAttribute('data-id')), { title: newTitle.trim() });
                loadAdminGames();
            } catch (error) { alert('Ошибка: ' + error.message); }
        });
    });
}

// --- ЗАГРУЗКА РАСПИСАНИЯ ---
async function loadAdminSchedule() {
    const tbody = document.getElementById('admin-schedule-body');
    if (!tbody) return;
    tbody.innerHTML = '<tr><td colspan="6" style="text-align: center;">Загрузка...</td></tr>';

    try {
        const { collection, getDocs } = await import('https://www.gstatic.com/firebasejs/11.6.0/firebase-firestore.js');
        const querySnapshot = await getDocs(collection(window.db, 'schedule'));
        tbody.innerHTML = '';

        if (querySnapshot.size === 0) {
            tbody.innerHTML = '<tr><td colspan="6" style="text-align: center;">Нет матчей</td></tr>';
            return;
        }

        querySnapshot.forEach((doc) => {
            const match = doc.data();
            tbody.innerHTML += `
                <tr>
                    <td>${match.date}</td>
                    <td>${match.tournament}</td>
                    <td>${match.opponent}</td>
                    <td>${match.time}</td>
                    <td>${match.result || '-'}</td>
                    <td>
                        <div class="admin-actions-cell">
                            <button class="mini-btn delete-match" data-id="${doc.id}">🗑️</button>
                        </div>
                    </td>
                </tr>
            `;
        });

        attachScheduleHandlers();
    } catch (error) { tbody.innerHTML = `<tr><td colspan="6" style="text-align: center; color: red;">Ошибка: ${error.message}</td></tr>`; }
}

// --- ЗАГРУЗКА СОСТАВА ---
async function loadAdminTeam() {
    const tbody = document.getElementById('admin-team-body');
    if (!tbody) return;
    tbody.innerHTML = '<tr><td colspan="6" style="text-align: center;">Загрузка...</td></tr>';

    try {
        const { collection, getDocs } = await import('https://www.gstatic.com/firebasejs/11.6.0/firebase-firestore.js');
        const querySnapshot = await getDocs(collection(window.db, 'team'));
        tbody.innerHTML = '';

        if (querySnapshot.size === 0) {
            tbody.innerHTML = '<tr><td colspan="6" style="text-align: center;">Нет игроков</td></tr>';
            return;
        }

        querySnapshot.forEach((doc) => {
            const player = doc.data();
            tbody.innerHTML += `
                <tr>
                    <td>${player.nick}</td>
                    <td>${player.name}</td>
                    <td>${player.role}</td>
                    <td>${player.discipline}</td>
                    <td>${player.rating}</td>
                    <td>
                        <div class="admin-actions-cell">
                            <button class="mini-btn delete-player" data-id="${doc.id}">🗑️</button>
                        </div>
                    </td>
                </tr>
            `;
        });

        attachTeamHandlers();
    } catch (error) { tbody.innerHTML = `<tr><td colspan="6" style="text-align: center; color: red;">Ошибка: ${error.message}</td></tr>`; }
}

// --- ОБРАБОТЧИКИ УДАЛЕНИЯ ДЛЯ РАСПИСАНИЯ И СОСТАВА ---
function attachScheduleHandlers() {
    document.querySelectorAll('.delete-match').forEach(btn => {
        btn.addEventListener('click', async function() {
            if (!confirm('Удалить этот матч?')) return;
            try {
                const { doc, deleteDoc } = await import('https://www.gstatic.com/firebasejs/11.6.0/firebase-firestore.js');
                await deleteDoc(doc(window.db, 'schedule', btn.getAttribute('data-id')));
                loadAdminSchedule();
            } catch (error) { alert('Ошибка: ' + error.message); }
        });
    });
}

function attachTeamHandlers() {
    document.querySelectorAll('.delete-player').forEach(btn => {
        btn.addEventListener('click', async function() {
            if (!confirm('Удалить этого игрока?')) return;
            try {
                const { doc, deleteDoc } = await import('https://www.gstatic.com/firebasejs/11.6.0/firebase-firestore.js');
                await deleteDoc(doc(window.db, 'team', btn.getAttribute('data-id')));
                loadAdminTeam();
            } catch (error) { alert('Ошибка: ' + error.message); }
        });
    });
}
