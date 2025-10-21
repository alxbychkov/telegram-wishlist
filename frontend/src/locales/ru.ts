export default {
  common: {
    loading: 'Загрузка...',
    error: 'Ошибка',
    success: 'Успешно',
    cancel: 'Отмена',
    save: 'Сохранить',
    delete: 'Удалить',
    edit: 'Редактировать',
    create: 'Создать',
    back: 'Назад',
    close: 'Закрыть',
    confirm: 'Подтвердить',
    yes: 'Да',
    no: 'Нет',
    empty: 'Пусто',
    indev: 'В разработке'
  },

  app: {
    name: 'WishClaimr',
  },

  auth: {
    login: 'Войти через Telegram',
    loginError: 'Ошибка входа',
    authError: 'Ошибка авторизации',
    userError: 'Ошибка загрузки пользователя',
    autoLoginError: 'Не удалось войти в приложение',
    retry: 'Попробовать снова',
    errorHint: 'Если проблема повторяется, попробуйте перезапустить приложение',
    appDescription: 'Создавай списки подарков и делись ими с друзьями',
  },

  nav: {
    home: 'Мои',
    favorites: 'Избранное',
    explore: 'История',
    profile: 'Профиль',
    'secret-santa': 'Санта',
  },

  home: {
    title: 'Мои вишлисты',
    create: 'Создать вишлист',
    empty: 'У вас пока нет вишлистов',
    emptyDescription:
      'Создайте свой первый вишлист и добавьте туда желаемые подарки',
    items: {
      one: 'подарок',
      few: 'подарка',
      many: 'подарков',
    },
    onHome: 'На главную',
  },

  wishlist: {
    sawWishlist: 'Посмотри мой вишлист 🎁',
    wishlist: 'Вишлист',
    name: 'Название вишлиста',
    new: 'Новый вишлист',
    edit: 'Редактировать',
    settings: 'Настройки вишлиста',
    delete: 'Удалить вишлист',
    deleteConfirm: 'Удалить вишлист навсегда? Это действие нельзя отменить.',
    deleted: 'Вишлист удален',
    notFound: 'Вишлист не найден',
    notFoundDescription:
      'Проверьте правильность ссылки или попросите владельца поделиться заново',
    title: 'Название',
    titlePlaceholder: 'Например: День рождения 2025',
    description: 'Описание',
    descriptionPlaceholder: 'Добавьте описание...',
    isPublic: 'Публичный вишлист',
    isPublicHint: 'Если выключено, вишлист будет доступен только по ссылке',
    share: 'Поделиться',
    copyLink: 'Копировать ссылку',
    linkCopied: '✓ Скопировано',
    empty: 'Список пуст',
    emptyDescription: 'Добавьте первый подарок в вишлист',
    emptyGuest: 'Пока нет подарков',
    emptyGuestDescription: 'Подождите, пока владелец добавит подарки',
    dangerZone: 'Опасная зона',
    dangerZoneDescription:
      'Удаление вишлиста необратимо. Все подарки и бронирования будут удалены.',
  },

  item: {
    addShort: 'Добавить',
    add: 'Добавить подарок',
    edit: 'Редактировать подарок',
    delete: 'Удалить',
    deleteConfirm: 'Удалить этот подарок?',
    deleted: 'Подарок удален',
    title: 'Название',
    titlePlaceholder: 'Например: iPhone 15 Pro',
    description: 'Описание',
    descriptionPlaceholder: 'Добавьте описание, размер, цвет и т.д.',
    url: 'Ссылка на товар',
    urlPlaceholder: 'https://example.com/product',
    imageUrl: 'Ссылка на изображение',
    imageUrlPlaceholder: 'https://example.com/image.jpg',
    price: 'Цена (₽)',
    priority: 'Приоритет',
    priorityLow: 'Низкий',
    priorityMedium: 'Средний',
    priorityHigh: 'Высокий',
    reserve: 'Забронировать',
    unreserve: 'Отменить бронь',
    reserved: '✓ Забронировано',
    autoFillHint: '💡 Вставьте ссылку и данные заполнятся автоматически',
    parseError: 'Не удалось получить данные по ссылке',
    link: 'Ссылка',
    urlError: 'Введите URL',
    productLink: 'Ссылка на товар',
  },

  favorites: {
    title: 'Выбранные подарки',
    empty: 'У вас нет забронированных подарков',
    emptyDescription:
      'Когда вы забронируете подарок из чьего-то вишлиста, он появится здесь',
    unreserveConfirm: 'Отменить бронирование этого подарка?',
    unreserveError: 'Ошибка при отмене бронирования',
  },

  explore: {
    title: 'История',
    sectionTitle: 'Просмотренные вишлисты',
    sectionDescription: 'Вишлисты, на которые вы переходили по ссылке',
    empty: 'История пуста',
    emptyDescription:
      'Здесь будут отображаться вишлисты, которые вы просматривали',
    today: 'Сегодня',
    yesterday: 'Вчера',
    daysAgo: '{count} дн. назад',
    anonimous: 'Аноним',
  },

  profile: {
    title: 'Профиль',
    settings: 'Настройки',
    language: 'Язык',
    languageDescription: 'Выберите язык интерфейса',
    notifications: 'Уведомления',
    theme: 'Тема',
    about: 'О приложении',
    version: 'Версия',
    logout: 'Выйти',
    comingSoon: 'Скоро',
  },

  language: {
    ru: 'Русский',
    en: 'English',
  },

  errors: {
    generic: 'Произошла ошибка',
    network: 'Ошибка сети',
    unauthorized: 'Необходима авторизация',
    notFound: 'Не найдено',
    validation: 'Ошибка валидации',
  },
  secretSanta: {
    title: 'Тайный Санта',
    myEvents: 'Мои события',
    create: 'Создать событие',
    join: 'Присоединиться',
    participants: 'Участники',
    participantsCount: '{count} участников',
    status: {
      DRAFT: 'Черновик',
      OPEN: 'Открыто',
      DRAWING: 'Жеребьевка',
      ACTIVE: 'Активно',
      REVEALED: 'Раскрыто',
      COMPLETED: 'Завершено',
      CANCELLED: 'Отменено',
    },

    // Создание события
    newEvent: 'Новое событие',
    eventTitle: 'Название события',
    eventTitlePlaceholder: 'Например: Тайный Санта 2025',
    eventDescription: 'Описание',
    eventDescriptionPlaceholder: 'Добавьте детали события...',
    eventDate: 'Дата события',
    priceLimit: 'Лимит цены (₽)',
    priceLimitPlaceholder: 'Например: 1000',
    allowWishlist: 'Разрешить вишлисты',
    allowWishlistHint: 'Участники смогут прикрепить свои вишлисты',
    allowExclusions: 'Разрешить исключения',
    allowExclusionsHint: 'Участники смогут указать кому не хотят дарить',

    // Детали события
    eventDetails: 'Детали события',
    organizer: 'Организатор',
    shareEvent: 'Поделиться событием',
    linkCopied: 'Ссылка скопирована',

    // Участники
    participantsList: 'Список участников',
    waiting: 'Ожидание участников',
    waitingDescription: 'Поделитесь ссылкой с друзьями',
    youAreParticipant: 'Вы участвуете',
    confirmParticipation: 'Подтвердить участие',

    // Настройки участника
    mySettings: 'Мои настройки',
    myWishlist: 'Мой вишлист',
    selectWishlist: 'Выбрать вишлист',
    noWishlist: 'Без вишлиста',
    exclusions: 'Исключения',
    exclusionsDescription: 'Выберите участников, которым вы не хотите дарить',
    noExclusions: 'Нет исключений',

    // Жеребьевка
    readyToDraw: 'Готово к жеребьевке',
    drawPairs: 'Провести жеребьевку',
    drawingInProgress: 'Идет жеребьевка...',
    drawSuccess: 'Жеребьевка проведена!',
    drawError: 'Ошибка жеребьевки',
    minParticipants: 'Минимум 3 участника',

    // Результат
    yourRecipient: 'Вы дарите подарок',
    recipientWishlist: 'Вишлист получателя',
    openWishlist: 'Открыть вишлист',
    markAsBought: 'Отметить как купленный',
    marked: '✓ Отмечено',
    giftStatus: 'Статус подарка',
    notBought: 'Не куплен',
    bought: 'Куплен',

    // Статистика
    statistics: 'Статистика',
    totalParticipants: 'Всего участников',
    boughtGifts: 'Куплено подарков',

    // Пустые состояния
    noEvents: 'У вас нет событий',
    noEventsDescription:
      'Создайте событие Тайного Санты или присоединитесь к существующему',

    // Ошибки
    joinError: 'Ошибка при присоединении',
    alreadyParticipant: 'Вы уже участник',
    eventNotOpen: 'Событие не принимает участников',
    drawFailed: 'Не удалось провести жеребьевку с текущими исключениями',
  },
  donation: {
    title: 'Поддержать автора',
    description:
      'Спасибо за использование WishClaimr! Ваша поддержка помогает развивать проект ❤️',
    amounts: {
      small: 'Кофе ☕',
      medium: 'Обед 🍕',
      large: 'Спасибо! 🎉',
    },
    stars: '⭐',
    processing: 'Открываем форму оплаты...',
    success: 'Спасибо за поддержку!',
    error: 'Ошибка при создании платежа',
    cancel: 'Отмена',
  },
};
