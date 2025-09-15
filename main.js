const canvas = document.getElementById('blocks');
    const ctx = canvas.getContext('2d');
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    const blocksArray = [];
    const numberOfBlocks = 30;

    class Block {
      constructor() {
        this.x = Math.random() * canvas.width;
        this.y = Math.random() * canvas.height;
        this.size = Math.random() * 20 + 20;
        this.speedX = (Math.random() - 0.5) * 2;
        this.speedY = (Math.random() - 0.5) * 2;
        this.rotation = Math.random() * Math.PI * 2;
        this.rotationSpeed = (Math.random() - 0.5) * 0.02;
        this.color = Math.random() > 0.5 ? '#00ccff' : '#ff0066';
        this.opacity = Math.random() * 0.5 + 0.3;
      }
      update() {
        this.x += this.speedX;
        this.y += this.speedY;
        this.rotation += this.rotationSpeed;
        if (this.x < 0 || this.x > canvas.width) this.speedX *= -1;
        if (this.y < 0 || this.y > canvas.height) this.speedY *= -1;
        this.opacity = 0.3 + 0.2 * Math.sin(Date.now() * 0.002 + this.x);
      }
      draw() {
        ctx.save();
        ctx.translate(this.x, this.y);
        ctx.rotate(this.rotation);
        ctx.fillStyle = this.color;
        ctx.globalAlpha = this.opacity;
        ctx.beginPath();
        ctx.rect(-this.size / 2, -this.size / 2, this.size, this.size);
        ctx.fill();
        ctx.shadowColor = this.color;
        ctx.shadowBlur = 15;
        ctx.fill();
        ctx.globalAlpha = 1;
        ctx.restore();
      }
    }

    function initBlocks() {
      for (let i = 0; i < numberOfBlocks; i++) {
        blocksArray.push(new Block());
      }
    }

    function animateBlocks() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      for (let i = 0; i < blocksArray.length; i++) {
        blocksArray[i].update();
        blocksArray[i].draw();
      }
      requestAnimationFrame(animateBlocks);
    }

    initBlocks();
    animateBlocks();

    window.addEventListener('resize', () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    });

    // Обработка формы
    const form = document.getElementById('clanForm');
    const successMessage = document.getElementById('successMessage');
    const errorMessage = document.getElementById('errorMessage');

    form.addEventListener('submit', async (e) => {
      e.preventDefault(); // Предотвращаем перезагрузку страницы
      console.log('Форма отправлена, перезагрузка предотвращена'); // Отладка

      // Собираем данные формы
      const robloxName = document.getElementById('robloxName').value;
      const profileLink = document.getElementById('profileLink').value;
      const age = document.getElementById('age').value;
      const experience = document.getElementById('experience').value;
      const reason = document.getElementById('reason').value;
      const contact = document.getElementById('contact').value;

      // Валидация ссылки на Roblox-профиль
      const robloxUrlPattern = /^https?:\/\/(www\.)?roblox\.com\/users\/.*/;
      if (!robloxUrlPattern.test(profileLink)) {
        errorMessage.textContent = 'Ошибка: Введите корректную ссылку на Roblox-профиль!';
        errorMessage.style.display = 'block';
        successMessage.style.display = 'none';
        setTimeout(() => errorMessage.style.display = 'none', 5000);
        console.log('Ошибка валидации: Неверная ссылка на Roblox-профиль');
        return;
      }

      // Формируем сообщение для Telegram
      const message = `🆕 Новая заявка в клан TAPD!\n` +
                     `Имя в Roblox: ${robloxName}\n` +
                     `Профиль: ${profileLink}\n` +
                     `Возраст: ${age}\n` +
                     `Опыт: ${experience}\n` +
                     `Почему хочет: ${reason}\n` +
                     `Контакт: ${contact}`;

      // Telegram Bot API параметры
      // Получите токен от @BotFather (пример: 123456:ABC-DEF1234ghIkl-zyx57W2v1u123ew11)
      // Получите chat_id: отправьте боту сообщение и проверьте через https://api.telegram.org/bot<твой_токен>/getUpdates
      const botToken = '8428228100:AAHdX_iTOQME1mh2WCQSdx3ktXbzCuzQOv4'; // Вставь свой API-токен
      const chatId = '8142198767'; // Вставь свой chat_id
      const url = `https://api.telegram.org/bot${botToken}/sendMessage?chat_id=${chatId}&text=${encodeURIComponent(message)}&parse_mode=HTML`;

      try {
        console.log('Отправка запроса к Telegram API...'); // Отладка
        const response = await fetch(url);
        const result = await response.json();
        console.log('Ответ от Telegram API:', result); // Отладка

        if (result.ok) {
          successMessage.style.display = 'block';
          errorMessage.style.display = 'none';
          form.reset();
          setTimeout(() => successMessage.style.display = 'none', 5000);
          console.log('Сообщение успешно отправлено в Telegram');
        } else {
          throw new Error(`Ошибка Telegram API: ${result.description}`);
        }
      } catch (error) {
        console.error('Ошибка при отправке:', error); // Отладка
        errorMessage.textContent = `Ошибка: ${error.message}. Проверь консоль.`;
        errorMessage.style.display = 'block';
        successMessage.style.display = 'none';
        setTimeout(() => errorMessage.style.display = 'none', 5000);
      }
    });