import i18n from "i18next";
import { initReactI18next } from "react-i18next";
export const langs = ["uz", "ru", "en"];
const rows: Record<string, string[]> = {
  nav: [
    "Bosh sahifa|Men haqimda|Loyihalar|Ko‘nikmalar|Yo‘lim|Aloqa",
    "Главная|Обо мне|Проекты|Навыки|Мой путь|Контакты",
    "Home|About|Projects|Skills|Journey|Contact",
  ],
  theme: ["Mavzuni almashtirish", "Сменить тему", "Change theme"],
  language: ["Til", "Язык", "Language"],
  menu: ["Menyu", "Меню", "Menu"],
  talk: ["Suhbatlashamiz", "Обсудить идею", "Let's Talk"],
  badge: [
    "Asoschi • Dasturchi • Tadbirkor",
    "Основатель • Разработчик • Предприниматель",
    "Founder • Developer • Entrepreneur",
  ],
  hello: ["Salom, men", "Привет, я", "Hi, I'm"],
  roles: [
    "BakeU.uz asoschisi|Dasturchi|Startap tadbirkori|IT ustoz|Raqamli innovator",
    "Основатель BakeU.uz|Разработчик ПО|Предприниматель|Преподаватель IT|Новатор в цифровой сфере",
    "Founder of BakeU.uz|Software Developer|Startup Entrepreneur|IT Instructor|Digital Innovator",
  ],
  intro: [
    "Men O‘zbekistondan bo‘lgan yosh tadbirkor va dasturchiman. Raqamli mahsulotlar yarataman, startaplarni rivojlantiraman va g‘oyalarni amaliy yechimlarga aylantiraman.",
    "Я молодой предприниматель и разработчик из Узбекистана. Создаю цифровые продукты, развиваю стартапы и превращаю идеи в решения реальных задач.",
    "I'm a young entrepreneur and software developer from Uzbekistan, passionate about building digital products, developing startups, and transforming ideas into real-world solutions.",
  ],
  explore: ["Loyihalarim", "Мои проекты", "Explore My Work"],
  contact: ["Bog‘lanish", "Связаться", "Contact Me"],
  cv: ["CV yuklab olish", "Скачать резюме", "Download CV"],
  scroll: ["Pastga suring", "Листайте вниз", "Scroll down"],
  location: ["O‘zbekiston", "Узбекистан", "Uzbekistan"],
  slogan: [
    "Men kod yozish bilan cheklanmayman. G‘oyalarni biznesga aylantiraman.",
    "Я не просто пишу код. Я превращаю идеи в бизнес.",
    "I don't just write code. I build ideas into businesses.",
  ],
  about: [
    "Kelajakni har bir g‘oya bilan quraman.",
    "Создаю будущее, идею за идеей.",
    "Building the future, one idea at a time.",
  ],
  bio: [
    "Men Muhammad Amin, 18 yoshli o‘zbekistonlik dasturchi, tadbirkor va BakeU.uz asoschisiman.|Biznes yaratish, yangi texnologiyalarni o‘rganish va raqamli mahsulotlar orqali haqiqiy muammolarni hal qilishni yaxshi ko‘raman.|IT darslarida o‘quvchilarga veb-dasturlash va zamonaviy texnologiyalarni o‘rgataman. Maqsadim — odamlarga foyda keltiradigan va mustaqil biznesga aylana oladigan mahsulotlar yaratish.",
    "Меня зовут Muhammad Amin. Мне 18 лет, я разработчик из Узбекистана, предприниматель и основатель BakeU.uz.|Я люблю создавать компании, изучать новые технологии и решать повседневные задачи с помощью цифровых продуктов.|На занятиях по IT я учу студентов программированию и современной веб-разработке. Моя цель — создавать полезные продукты, способные вырасти в устойчивый бизнес.",
    "My name is Muhammad Amin. I'm an 18-year-old software developer, entrepreneur, and founder of BakeU.uz from Uzbekistan.|Beyond programming, I enjoy building businesses, exploring new technologies and designing digital products that solve real problems.|I teach IT and help students learn web development, programming and modern technologies. My goal is to build innovative products that create meaningful value and grow into successful businesses.",
  ],
  facts: [
    "18 yosh|O‘zbekistondan|Startap asoschisi|Dasturchi|IT ustoz|Hamkorlikka ochiqman",
    "18 лет|Из Узбекистана|Основатель стартапа|Разработчик ПО|Преподаватель IT|Открыт к сотрудничеству",
    "18 Years Old|Based in Uzbekistan|Startup Founder|Software Developer|IT Instructor|Open to Collaboration",
  ],
  feature: [
    "Asoschi va startap loyiham",
    "Мой стартап и роль основателя",
    "Founder & startup project",
  ],
  tag: [
    "Uyda taom tayyorlovchilar va xaridorlarni bog‘laymiz.",
    "Соединяем домашних кулинаров с покупателями.",
    "Connecting homemade food creators with customers.",
  ],
  bake: [
    "BakeU — mahalliy qandolatchilardan uyda pishirilgan tort, pechenye va boshqa shirinliklarni topish uchun marketpleys.",
    "BakeU — маркетплейс, где можно найти домашние торты, печенье, выпечку и другие угощения от местных кулинаров.",
    "BakeU is a marketplace connecting independent home bakers and food creators with people looking for homemade cakes, cookies, pastries and other treats.",
  ],
  visit: ["BakeU.uz saytiga", "На сайт BakeU.uz", "Visit BakeU.uz"],
  case: ["Loyiha tafsilotlari", "История проекта", "Explore Case Study"],
  scope: [
    "Ishlab chiqilgan va rejalashtirilgan imkoniyatlar. Har bir funksiyaning ishga tushganligi tasdiqlanmagan.",
    "Разработанные и запланированные функции. Доступность каждой из них пока не подтверждена.",
    "Developed and planned capabilities. Individual launch statuses are unconfirmed.",
  ],
  features: [
    "Marketpleys|Xaridor va sotuvchi profillari|Do‘kon yaratish|Mahsulotlar katalogi|Savat|Saralanganlar|Buyurtmalarni boshqarish|Telegram integratsiyasi|Joylashuv bo‘yicha qidirish|Ko‘p tilli interfeys|Boshqaruv paneli",
    "Маркетплейс|Профили покупателей и продавцов|Создание магазина|Каталог товаров|Корзина|Избранное|Управление заказами|Интеграция с Telegram|Поиск рядом|Многоязычный интерфейс|Панель управления",
    "Online marketplace|Buyer and seller profiles|Online shop creation|Product catalog|Shopping cart|Favorites|Order management|Telegram integration|Location-based discovery|Multilingual interface|Administration system",
  ],
  founder: [
    "Asoschi|Mahsulotni rivojlantirish|Biznes strategiyasi|Frontend dasturlash|Mahsulot dizayni|Startapni boshqarish",
    "Основатель|Развитие продукта|Бизнес-стратегия|Фронтенд-разработка|Дизайн продукта|Управление стартапом",
    "Founder|Product development|Business strategy|Frontend development|Product design|Startup management",
  ],
  projects: ["Tanlangan loyihalar", "Избранные проекты", "Selected projects"],
  view: ["Loyihani ko‘rish", "Смотреть проект", "View Project"],
  preview: ["Konsept", "Концепт", "Concept"],
  names: [
    "BakeU.uz|BizFly|MyToysShop|Onlayn ta’lim platformasi|Toy Cuddle",
    "BakeU.uz|BizFly|MyToysShop|Платформа онлайн-обучения|Toy Cuddle",
    "BakeU.uz|BizFly|MyToysShop|Online Education Platform|Toy Cuddle",
  ],
  category: [
    "Oziq-ovqat|Avtomatlashtirish|Elektron savdo|Ta’lim|Ijtimoiy savdo",
    "Еда|Автоматизация|Онлайн-торговля|Образование|Социальная коммерция",
    "Food marketplace|Automation|E-commerce|Education|Social commerce",
  ],
  status: [
    "Faol startap|Konsept|Holati aniqlanmagan|Konsept|Ilk loyiha",
    "Активный стартап|Концепт|Статус не уточнён|Концепт|Ранний проект",
    "Active startup|Concept|Status unconfirmed|Concept|Early project",
  ],
  role: [
    "Asoschi|G‘oya muallifi|Dasturchi|G‘oya muallifi|Tadbirkor",
    "Основатель|Автор концепции|Разработчик|Автор концепции|Предприниматель",
    "Founder|Concept creator|Developer|Concept creator|Entrepreneur",
  ],
  desc: [
    "Uy taomlari marketpleysi.|Instagram bizneslari uchun sun’iy intellekt yordamida muloqot va avtomatik javoblar.|Katalog, savat, saralanganlar, profillar va boshqaruv paneliga ega o‘yinchoq do‘koni.|O‘qituvchi va o‘quvchilar uchun dars jadvali, uy vazifalari va natijalar nazorati.|O‘yinchoqlar, ijtimoiy tarmoqlardagi reklama va raqamli biznes bo‘yicha ilk tajribam.",
    "Маркетплейс домашней еды.|Автоматизация общения с клиентами и ответов в Instagram с помощью ИИ.|Магазин игрушек с каталогом, корзиной, избранным, профилями и панелью управления.|Расписание, домашние задания и отслеживание прогресса для учителей и учеников.|Мой ранний опыт в продаже игрушек, маркетинге в соцсетях и развитии цифрового бизнеса.",
    "A startup marketplace for homemade food.|AI-powered customer communication, automated replies and business workflows for Instagram.|A toy store with product catalogs, shopping carts, favorites, profiles and administration.|Lesson scheduling, homework and progress tracking for teachers and students.|An early venture in toys, social media marketing and digital business development.",
  ],
  detail: [
    "Maqsad — mahalliy tadbirkorlarga onlayn do‘kon ochish, mahsulotlarni boshqarish, buyurtma olish va o‘sishda yordam berish.|G‘oya takroriy savollarga javoblarni avtomatlashtirish va murakkab suhbatlarni biznes egasiga qoldirishga asoslangan.|Xaridor yoqtirgan mahsulotini saqlab, keyin savatga qo‘shishi mumkin. Administrator esa katalogni boshqaradi.|G‘oya darsdan topshiriqqacha bo‘lgan jarayonni bir joyga jamlaydi. O‘qituvchi natijalarni, ma’muriyat esa o‘quv jarayonini kuzatadi.|Bu loyihada mahsulotni ijtimoiy tarmoqlarda taqdim etish va xaridor bilan bevosita muloqot qilishni o‘rgandim.",
    "Задача — помочь местным предпринимателям открыть онлайн-магазин, управлять ассортиментом, получать заказы и развивать бизнес.|Идея в том, чтобы автоматизировать ответы на повторяющиеся вопросы и оставить владельцу бизнеса сложные диалоги.|Покупатель может сохранить игрушку в избранное и позже добавить её в корзину. Администратор управляет каталогом.|Идея объединяет уроки и задания. Учитель следит за прогрессом, а администрация координирует учебный процесс.|Проект помог мне изучить подачу товаров в соцсетях и прямое общение с покупателями.",
    "The goal is to help local entrepreneurs set up online shops, manage products, receive orders and grow their businesses.|The concept pairs automated replies to recurring questions with a handoff to the business owner for more complex conversations.|A shopper can save a toy to favorites and return to add it to the cart. An administrator manages the catalog.|The concept links lessons with assignments. Teachers can follow student progress while administrators coordinate the program.|I explored how to present toys on social media and communicate directly with potential buyers.",
  ],
  unknown: [
    "Texnologiyalar aniqlanmagan",
    "Стек не указан",
    "Stack unspecified",
  ],
  tech: [
    "Loyiha texnologiyalari",
    "Технологии проекта",
    "Project technologies",
  ],
  myrole: ["Mening rolim", "Моя роль", "My role"],
  groups: [
    "Frontend|Dasturlash vositalari|Jamoa infratuzilmasi|AI vositalari|Tadbirkorlik",
    "Фронтенд|Инструменты разработки|Инфраструктура команд|Инструменты ИИ|Предпринимательство",
    "Frontend|Development tools|Project team infrastructure|AI tools|Entrepreneurship",
  ],
  business: [
    "Startap yaratish|Mahsulotni rejalash|Biznes strategiyasi|Mahsulot dizayni|Raqamli marketing|Loyihalarni boshqarish|IT ta’lim",
    "Развитие стартапов|Планирование продукта|Бизнес-стратегия|Дизайн продукта|Цифровой маркетинг|Управление проектами|Обучение IT",
    "Startup development|Product planning|Business strategy|Product design|Digital marketing|Project management|IT education",
  ],
  responsive: [
    "Moslashuvchan dizayn",
    "Адаптивный дизайн",
    "Responsive Web Design",
  ],
  journey: [
    "Dasturlash va veb texnologiyalar bilan tanishdim|Birinchi sayt va ilovalarimni yaratdim|17 yoshimda ilk biznes loyihalarimni boshladim|Elektron savdo loyihalarini ishlab chiqdim|IT ustoz bo‘ldim|BakeU.uz startapiga asos soldim|AI yordamida biznesni avtomatlashtirishni o‘rganyapman|Keyingi maqsadim — yangi texnologik kompaniyalar yaratish",
    "Открыл для себя программирование и веб-разработку|Создал первые сайты и приложения|В 17 лет запустил первые бизнес-проекты|Занялся проектами в сфере электронной коммерции|Стал преподавателем IT|Основал BakeU.uz|Изучаю автоматизацию бизнеса с помощью ИИ|Впереди — создание новых технологических компаний",
    "Discovered programming and web development|Created my first websites and applications|Started my first entrepreneurial projects at 17|Developed e-commerce projects|Became an IT instructor|Founded BakeU.uz|Exploring AI-powered business automation|Looking ahead to building new technology businesses",
  ],
  teach: [
    "Bilim ulashaman. Yangi avlodga yo‘l ochaman.",
    "Делюсь знаниями. Ращу новое поколение.",
    "Sharing knowledge. Building the next generation.",
  ],
  lessons: [
    "O‘quvchilarim bilan HTML va CSS yordamida sahifalar tuzamiz, turli ekranlarga moslaymiz va JavaScript orqali interaktiv frontend yaratamiz.",
    "Со студентами мы создаём страницы на HTML и CSS, адаптируем их к разным экранам и добавляем интерактивность с помощью JavaScript.",
    "I help students build pages with HTML and CSS, adapt layouts to different screens and develop interactive frontends with JavaScript.",
  ],
  vision: [
    "Kelajak uni yaratganlarga tegishli.",
    "Будущее принадлежит тем, кто его создаёт.",
    "The future belongs to those who build it.",
  ],
  mission: [
    "Yangi raqamli mahsulotlar va barqaror texnologik kompaniyalar yaratib, mahalliy tadbirkorlarni qo‘llab-quvvatlash va O‘zbekiston texnologiya ekotizimini rivojlantirishni istayman. Texnologiyalar muammolarni hal qilish, imkoniyatlar ochish va katta g‘oyalarni amalga oshirishga xizmat qiladi.",
    "Я хочу создавать цифровые продукты и устойчивые компании, поддерживать местных предпринимателей и развивать технологическую экосистему Узбекистана. Технологии помогают решать проблемы, открывать возможности и воплощать смелые идеи.",
    "My vision is to create innovative digital products, build sustainable technology businesses, support local entrepreneurs and contribute to Uzbekistan’s technology ecosystem. Technology helps us solve problems, create opportunities and turn ambitious ideas into reality.",
  ],
  together: [
    "Birga ajoyib loyiha yarataylik.",
    "Давайте создадим что-то особенное вместе.",
    "Let's build something extraordinary together.",
  ],
  open: [
    "Startaplar, biznes hamkorligi, dasturlash, mahsulot yaratish va texnologiyalar haqida suhbatga ochiqman.",
    "Открыт для сотрудничества со стартапами, деловых партнёрств, разработки ПО и продуктов, обсуждения технологий.",
    "Available for startup collaborations, business partnerships, development projects, product development and technology discussions.",
  ],
  fields: [
    "Ism va familiya|Elektron pochta|Mavzu|Xabar",
    "Имя и фамилия|Электронная почта|Тема|Сообщение",
    "Full name|Email|Subject|Message",
  ],
  send: ["Xabar yuborish", "Отправить", "Send Message"],
  sending: ["Yuborilmoqda…", "Отправляем…", "Sending…"],
  success: ["Xabar yetkazildi.", "Сообщение доставлено.", "Message delivered."],
  error: [
    "Xabar yuborilmadi. Keyinroq urinib ko‘ring.",
    "Не удалось отправить. Попробуйте позже.",
    "Could not send. Please try later.",
  ],
  pending: [
    "Yetkazish hali tasdiqlanmadi.",
    "Доставка пока не подтверждена.",
    "Delivery is still unconfirmed.",
  ],
  offline: [
    "Xabar yuborish hali sozlanmagan.",
    "Отправка сообщений пока не настроена.",
    "Messaging is not configured yet.",
  ],
  missing: ["Sahifa topilmadi", "Страница не найдена", "Page not found"],
  next: ["Keyingi", "Далее", "Next"],
  prev: ["Oldingi", "Назад", "Previous"],
};
const saved = localStorage.getItem("lang") || "uz";
i18n
  .use(initReactI18next)
  .init({
    lng: langs.includes(saved) ? saved : "uz",
    fallbackLng: "uz",
    resources: Object.fromEntries(
      langs.map((lang, i) => [
        lang,
        {
          translation: Object.fromEntries(
            Object.entries(rows).map(([key, value]) => [key, value[i]]),
          ),
        },
      ]),
    ),
    interpolation: { escapeValue: false },
  });
export const list = (key: string) => String(i18n.t(key)).split("|");
export default i18n;
