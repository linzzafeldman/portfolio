
  # Olga Feldman Portfolio

  This is a code bundle for Olga Feldman Portfolio. The original project is available at https://www.figma.com/design/zojyYqalmwqX4V58xPeXzK/Olga-Feldman-Portfolio.

  ## Running the code

  Run `npm i` to install the dependencies.

  Run `npm run dev` to start the development server.

## Редактор сайта

Откройте [админку](https://olgafeldman.com/admin). При первом входе на устройстве подключите fine-grained ключ владельца GitHub с доступом только к `linzzafeldman/portfolio` и правом `Contents: Read and write`. Задайте пароль для этого браузера. Переключатель Русский / English доступен и до входа.

Выберите страницу слева, раскройте нужный раздел и измените поля. Для новой выставки или арт-проекта выберите «Art → Новая страница», укажите тип, название и адрес. Редактор откроет созданную страницу и добавит её карточку в каталог. Текст и обложку карточки можно изменить на странице в блоке «Карточка в каталоге». Черновик остаётся в открытой вкладке до нажатия «Опубликовать». Публикация отправляет тексты, загрузки и новые адреса одним коммитом в main. Обновление домена выполняет GitHub Pages.

На новом устройстве создайте отдельный ключ и пароль. Для замены истёкшего ключа используйте «Подключить другой ключ». При потере устройства отзовите его ключ в настройках GitHub.

Контент хранится в `public/content/site.json`, загрузки в `public/uploads`. Сборка `npm run build` обновляет каталог `docs`. Перед локальными изменениями получите последние коммиты из main, чтобы учесть публикации редактора.
