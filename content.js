const SERVER_URL = 'http://127.0.0.1:5000';

async function checkCommands() {
    try {
        const res = await fetch(`${SERVER_URL}/get_command`);
        const data = await res.json();
        
        if (data && data.action) {
            let btn = null;
            const btns = Array.from(document.querySelectorAll('button, [role="button"]'));
            
            btns.forEach(b => {
                const label = (b.getAttribute('aria-label') || b.title || b.innerText || "").toLowerCase();
                
                // Навигация
                if (data.action === 'next' && label.includes('следующ')) btn = b;
                if (data.action === 'prev' && label.includes('предыдущ')) btn = b;
                if (data.action === 'play' && (label.includes('воспроизвед') || label.includes('пауз')) && !label.includes('очеред')) btn = b;
                
                // Лайки (строгая проверка)
                if (data.action === 'like' && label.includes('нравится') && !label.includes('не ')) btn = b;
                if (data.action === 'dislike' && (label.includes('не нравится') || label.includes('дизлайк'))) btn = b;
                
                // Шаффл и Репит
                if (data.action === 'shuffle' && (label.includes('перемешать') || label.includes('shuffle') || b.querySelector('[class*="shuffle"]'))) btn = b;
                if (data.action === 'repeat' && (label.includes('повтор') || label.includes('repeat'))) btn = b;
            });

            // Запасной поиск по иконкам, если кнопки не нашлись по тексту
            if (!btn) {
                if (data.action === 'shuffle') btn = document.querySelector('[class*="shuffle"]')?.closest('button');
                if (data.action === 'repeat') btn = document.querySelector('[class*="repeat"]')?.closest('button');
            }
            
            if (btn) btn.click();
        }
    } catch (e) {}
}

async function syncTrack() {
    try {
        let title = "Моя волна", artist = "";
        if (navigator.mediaSession?.metadata) {
            title = navigator.mediaSession.metadata.title;
            artist = navigator.mediaSession.metadata.artist;
        }
        await fetch(`${SERVER_URL}/update_info`, {
            method: 'POST',
            headers: {'Content-Type': 'application/json'},
            body: JSON.stringify({ title, artist })
        });
    } catch (e) {}
}

setInterval(checkCommands, 600);
setInterval(syncTrack, 2000);
