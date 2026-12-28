(() => {
  "use strict";

  const grid = document.getElementById("siteNewsGrid");
  if (!grid) return;

  const apiUrl =
    "https://api.github.com/repos/ALCASH012/vortex-site/commits"
    + "?path=docs&per_page=20";
  const ignoredCommitPrefix = "b470a16";

  const summaries = {
    // vx-site-news-curation-v2
    "Сохранить дизайн Вихря": {
      title: "Обновлён дизайн помощника Вихрь",
      description: "Обновлено окно помощника и добавлен тематический фон."
    },
    'Revert "Опубликовать видеофон и непрозрачные панели"': {
      title: "Видеообои главной страницы отключены",
      description: "Видеофон убран, прежнее оформление панелей восстановлено."
    },
    'Revert "Сделать левую панель главной прозрачной"': {
      title: "Боковая панель снова с тёмным фоном",
      description: "Для левой навигации главной восстановлен непрозрачный фон."
    },
    "Восстановить скрытие кнопки размещения": {
      title: "Кнопка размещения снова скрыта",
      description: "Кнопка размещения объявления не показывается в боковой навигации."
    },
    "Завершить оформление страницы профиля": {
      title: "Обновлён дизайн профиля",
      description: "Завершено оформление страницы профиля продавца."
    },
    "Уточнить формулировки новостей": {
      title: "Новости рассказывают о готовых изменениях",
      description: "Заголовки теперь описывают опубликованные улучшения, а не формулируются как задачи."
    },
    "Исправить перекрытие меню сортировки": {
      title: "Меню сортировки отображается поверх остальных фильтров",
      description: "Список вариантов больше не скрывается за соседними полями фильтра."
    },
    "Переставить кнопки мобильной навигации": {
      title: "В нижней панели появились Вихрь и Сообщения",
      description: "Поиск и Питомцы убраны из панели быстрого доступа; функции страницы сохранены."
    },
    "Обновить оформление настроек": {
      title: "Оформление настроек обновлено",
      description: "Цвета и элементы окна настроек приведены к макету для тёмной и светлой тем."
    },
    "Сделать мобильные новости листаемыми": {
      title: "Новости на телефонах теперь листаются свайпом",
      description: "Карточки новостей на мобильных устройствах прокручиваются по горизонтали."
    },
    "Сделать мобильные фильтры компактнее": {
      title: "Дополнительные фильтры на телефонах стали компактнее",
      description: "Поиск и город видны сразу, остальные фильтры открываются по кнопке."
    },
    "Уплотнить мобильную навигацию": {
      title: "Мобильная навигация стала компактнее",
      description: "Основные разделы собраны в нижней панели, дополнительные действия доступны через «Ещё»."
    },
    "Сделать мобильные карточки компактнее": {
      title: "Карточки объявлений на телефонах стали компактнее",
      description: "Объявления размещаются в две колонки, фотографии уменьшены, карточки выровнены по высоте."
    },
    "Новости сайта обновляются автоматически": {
      title: "Новости сайта обновляются автоматически",
      description: "Раздел теперь показывает последние опубликованные изменения сайта."
    },
    "Require sign-in to publish listings": {
      title: "Для публикации объявления нужен вход",
      description: "Просматривать объявления можно без входа, а для публикации на сервере нужно войти в аккаунт."
    },
    "Fix listing edit submission": {
      title: "Исправлено сохранение изменений объявления",
      description: "Владелец может сохранить изменения своего объявления через форму редактирования."
    },
    "Update Vihor listing edit answer": {
      title: "Вихрь рассказывает, как изменить объявление",
      description: "Обновлены ответ помощника и его голосовая озвучка."
    },
    "Add homepage updates section": {
      title: "На главной появился раздел новостей",
      description: "Добавлен блок с новостями об улучшениях сайта."
    },
    "Style homepage sort menu": {
      title: "Обновлено меню сортировки объявлений",
      description: "Меню сортировки оформлено в стиле сайта."
    },
    "Style listing select menus": {
      title: "Обновлены меню параметров объявления",
      description: "Списки выбора параметров получили единое оформление."
    },
    "Restyle listing dialog": {
      title: "Обновлено окно объявления",
      description: "Изменено оформление формы создания объявления."
    },
    "Prevent duplicate listings when editing": {
      title: "Добавлена защита от дублей при редактировании",
      description: "Редактирование объявления защищено от случайного создания дубликата."
    },
    "Update Vihor greeting voice": {
      title: "Обновлено голосовое приветствие Вихря",
      description: "Изменено голосовое приветствие помощника."
    },
    "Add voice to Vihor answers": {
      title: "Вихрь получил голосовые ответы",
      description: "Для ответов помощника добавлена озвучка."
    },
    "Remove demo wording from site labels": {
      title: "Обновлены подписи на сайте",
      description: "Из пользовательских подписей убраны демонстрационные формулировки."
    },
    "Prepare desktop release v1.1.1": {
      title: "Подготовлен выпуск приложения 1.1.1",
      description: "Подготовлена версия приложения для компьютера."
    }
  };

  function makeNewsItem(record) {
    const sha = String(record?.sha || "");
    if (!sha || sha.startsWith(ignoredCommitPrefix)) return null;

    const commit = record?.commit || {};
    const subject = String(commit.message || "")
      .split(/\r?\n/, 1)[0]
      .trim();
    const rawDate = commit.committer?.date || commit.author?.date || "";
    const date = new Date(rawDate);

    if (!subject || !Number.isFinite(date.getTime())) return null;

    const summary = summaries[subject];
    // Неизвестные коммиты не превращаем в одинаковые пустые новости.
    if (!summary) return null;
    return {
      date,
      title: summary.title,
      description: summary.description
    };
  }

  function makeCard(item) {
    const article = document.createElement("article");
    article.className = "site-update";

    const time = document.createElement("time");
    time.dateTime = item.date.toISOString();
    time.textContent = new Intl.DateTimeFormat("ru-RU", {
      day: "numeric",
      month: "long",
      year: "numeric",
      timeZone: "Europe/Moscow"
    }).format(item.date);

    const title = document.createElement("h3");
    title.textContent = item.title;

    const description = document.createElement("p");
    description.textContent = item.description;

    article.append(time, title, description);
    return article;
  }

  async function loadNews() {
    const response = await fetch(apiUrl, {
      headers: { "Accept": "application/vnd.github+json" }
    });
    if (!response.ok) {
      throw new Error("GitHub API вернул статус " + response.status);
    }

    const records = await response.json();
    if (!Array.isArray(records)) {
      throw new Error("GitHub API вернул неожиданный формат данных.");
    }

    const items = records
      .map(makeNewsItem)
      .filter(Boolean)
      .sort((a, b) => b.date.getTime() - a.date.getTime())
      .slice(0, 5);

    if (!items.length) return;

    const fragment = document.createDocumentFragment();
    items.forEach(item => fragment.append(makeCard(item)));
    grid.replaceChildren(fragment);
  }

  loadNews().catch(error => {
    // При ошибке API остаются заранее размещённые новости.
    console.warn("Не удалось автоматически обновить новости:", error);
  });
})();
